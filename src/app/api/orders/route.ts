import { NextResponse } from "next/server";
import { z } from "zod";
import { loadStore, mutateStore, newId, nowIso, storeInfo } from "@/lib/db";
import { StoreReadOnlyError } from "@/lib/db/store";
import type { Order, OrderItem } from "@/lib/store-types";
import { orderReference } from "@/lib/utils";

/** Server-side pricing: the client never decides what a piece costs. */
const lineSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
});

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  address: z.string().trim().min(6).max(240),
  city: z.string().trim().min(2).max(60),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  governorate: z.string().trim().max(60).optional(),
  country: z.string().trim().max(60).default("Oman"),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
  paymentMethod: z.enum(["COD", "MANUAL"]).default("COD"),
  items: z.array(lineSchema).min(1, "Your bag is empty."),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check the form.",
        field: parsed.error.issues[0]?.path?.[0],
      },
      { status: 422 },
    );
  }

  const store = await loadStore();
  const settings = Object.fromEntries(
    store.settings.map((setting) => [setting.key, setting.value]),
  );
  const threshold = Number(settings["store.freeShippingThreshold"] ?? 20000);
  const flat = Number(settings["store.shippingFlat"] ?? 500);

  // Re-price every line from the catalogue.
  const items: OrderItem[] = [];
  // Tracks what this order has already claimed so two lines cannot oversell one product.
  const heldQuantities = new Map<string, number>();
  for (const line of parsed.data.items) {
    const product = store.products.find(
      (item) => item.id === line.productId && item.status === "PUBLISHED",
    );
    if (!product) {
      return NextResponse.json(
        { error: "One of the pieces is no longer available." },
        { status: 409 },
      );
    }
    const variantIds = line.variantId ? line.variantId.split("+") : [];
    const variant = variantIds.length
      ? product.variants.find((item) => variantIds.includes(item.id))
      : undefined;
    const variantName = variantIds.length
      ? product.variants
          .filter((item) => variantIds.includes(item.id))
          .map((item) => item.name)
          .join(" · ")
      : undefined;
    // Never sell more than the shelf holds. Quantity is capped by the variant when
    // one is chosen, otherwise by the product's own stock.
    const available = variant ? variant.stock : product.stock;
    const held = heldQuantities.get(product.id) ?? 0;
    if (available - held < line.quantity) {
      return NextResponse.json(
        {
          error:
            available - held <= 0
              ? `${product.name} has just sold out.`
              : `Only ${available - held} of ${product.name} remain${available - held === 1 ? "s" : ""}.`,
          productId: product.id,
        },
        { status: 409 },
      );
    }
    heldQuantities.set(product.id, held + line.quantity);

    items.push({
      id: newId("oi"),
      productId: product.id,
      name: product.name,
      variant: variantName || variant?.name,
      image: product.images[0]?.url ?? null,
      price: product.price,
      quantity: line.quantity,
    });
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping = subtotal >= threshold || subtotal === 0 ? 0 : flat;
  const total = subtotal + shipping;
  const reference = orderReference();
  const now = nowIso();

  const order: Order = {
    id: newId("ord"),
    reference,
    status: "PENDING",
    paymentStatus: "UNPAID",
    paymentMethod:
      parsed.data.paymentMethod === "COD" ? "Cash on delivery" : "Invoice",
    customerName: parsed.data.customerName,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone || undefined,
    address: parsed.data.address,
    city: parsed.data.city,
    postalCode: parsed.data.postalCode || undefined,
    governorate: parsed.data.governorate || undefined,
    country: parsed.data.country || "Oman",
    notes: parsed.data.notes || undefined,
    subtotal,
    shipping,
    total,
    items,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await mutateStore((draft) => {
      draft.orders.unshift(order);
      // Reserve stock for what was sold; the studio can adjust in the console.
      for (const item of items) {
        const product = draft.products.find(
          (product) => product.id === item.productId,
        );
        if (!product) continue;
        product.stock = Math.max(0, product.stock - item.quantity);
        product.salesCount += item.quantity;
        if (item.variant) {
          for (const variant of product.variants) {
            if (item.variant.split(" · ").includes(variant.name)) {
              variant.stock = Math.max(0, variant.stock - item.quantity);
            }
          }
        }
        product.updatedAt = now;
      }
    });
  } catch (error) {
    if (error instanceof StoreReadOnlyError) {
      return NextResponse.json(
        {
          error:
            "This deployment is running on a read-only catalogue, so it cannot record orders. " +
            "Connect a database (DB_DRIVER=pg or mongo) — see the README.",
          code: "STORE_READ_ONLY",
        },
        { status: 503 },
      );
    }
    throw error;
  }

  const driver = await storeInfo();

  return NextResponse.json({
    order: {
      reference: order.reference,
      total: order.total,
      subtotal: order.subtotal,
      shipping: order.shipping,
      email: order.email,
    },
    checkoutMode: process.env.CHECKOUT_MODE ?? "manual",
    storage: driver.description,
  });
}
