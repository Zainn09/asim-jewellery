"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { mutateStore, newId, nowIso } from "@/lib/db";
import type { Product, ProductImage, Variant } from "@/lib/store-types";
import { slugify } from "@/lib/utils";

/** Every mutation re-checks the session — server actions are public endpoints. */
async function guard() {
  const session = await getSession();
  if (!session) throw new Error("Not authorised");
  return session;
}

function refresh(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

const productSchema = z.object({
  name: z.string().trim().min(2).max(90),
  subtitle: z.string().trim().max(140).optional().or(z.literal("")),
  description: z.string().trim().min(10).max(4000),
  story: z.string().trim().max(2000).optional().or(z.literal("")),
  price: z.coerce.number().int().min(0).max(10_000_000),
  comparePrice: z.union([z.coerce.number().int().min(0), z.literal("")]).optional(),
  sku: z.string().trim().max(40).optional().or(z.literal("")),
  material: z.string().trim().max(80).optional().or(z.literal("")),
  gemstone: z.string().trim().max(80).optional().or(z.literal("")),
  colour: z.string().trim().max(60).optional().or(z.literal("")),
  occasion: z.string().trim().max(40).optional().or(z.literal("")),
  dimensions: z.string().trim().max(120).optional().or(z.literal("")),
  weight: z.string().trim().max(40).optional().or(z.literal("")),
  care: z.string().trim().max(1000).optional().or(z.literal("")),
  badge: z.string().trim().max(30).optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  collectionId: z.string().optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0).max(9999),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  featured: z.string().optional(),
  isNew: z.string().optional(),
  bestSeller: z.string().optional(),
  imageUrls: z.string().max(4000).optional(),
  variantLines: z.string().max(2000).optional(),
});

function parseImages(raw: string | undefined, name: string): ProductImage[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((line, index) => {
      // format: /path.jpg | alt text
      const [url, ...altParts] = line.split("|");
      const alt = altParts.join("|").trim() || name;
      return { id: `img_${index}_${Math.random().toString(36).slice(2, 6)}`, url: url.trim(), alt, position: index };
    });
}

function parseVariants(raw: string | undefined): Variant[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((line, index) => {
      // format: Group: Value | stock
      const [label, stockPart] = line.split("|");
      const [group, ...valueParts] = label.split(":");
      const value = valueParts.join(":").trim() || label.trim();
      const groupName = valueParts.length ? group.trim() : "Option";
      const stock = Number(stockPart ?? 5) || 0;
      return {
        id: `var_${index}_${Math.random().toString(36).slice(2, 6)}`,
        name: value,
        group: groupName,
        price: null,
        stock,
      };
    });
}

export async function saveProduct(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const raw = Object.fromEntries(formData.entries());
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    redirect(`/admin/products?saved=0&error=${encodeURIComponent(parsed.error.issues[0]?.message ?? "Please check the form.")}`);
  }
  const data = parsed.data;
  const images = parseImages(data.imageUrls, data.name);
  const variants = parseVariants(data.variantLines);

  await mutateStore((store) => {
    const existing = store.products.find((product) => product.id === id);
    const base: Product = existing ?? {
      id: newId("prd"),
      slug: slugify(data.name),
      name: data.name,
      description: data.description,
      price: data.price,
      comparePrice: null,
      status: "DRAFT",
      featured: false,
      isNew: false,
      bestSeller: false,
      salesCount: 0,
      stock: 0,
      position: store.products.length + 1,
      categoryId: null,
      collectionId: null,
      images: [],
      variants: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const updated: Product = {
      ...base,
      name: data.name,
      subtitle: data.subtitle || undefined,
      description: data.description,
      story: data.story || undefined,
      price: data.price,
      comparePrice: typeof data.comparePrice === "number" ? data.comparePrice : null,
      sku: data.sku || undefined,
      material: data.material || undefined,
      gemstone: data.gemstone || undefined,
      colour: data.colour || undefined,
      occasion: data.occasion || undefined,
      dimensions: data.dimensions || undefined,
      weight: data.weight || undefined,
      care: data.care || undefined,
      badge: data.badge || null,
      categoryId: data.categoryId || null,
      collectionId: data.collectionId || null,
      stock: data.stock,
      status: data.status,
      featured: data.featured === "on",
      isNew: data.isNew === "on",
      bestSeller: data.bestSeller === "on",
      images: images.length ? images : base.images,
      variants: variants.length ? variants : base.variants,
      updatedAt: nowIso(),
    };

    if (existing) {
      store.products = store.products.map((product) => (product.id === id ? updated : product));
    } else {
      store.products.push(updated);
    }
  });

  refresh("/", "/shop", "/admin/products", "/collections");
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  await mutateStore((store) => {
    store.products = store.products.filter((product) => product.id !== id);
  });
  refresh("/", "/shop", "/admin/products");
  redirect("/admin/products?deleted=1");
}

export async function toggleProductStatus(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  await mutateStore((store) => {
    const product = store.products.find((item) => item.id === id);
    if (product) {
      product.status = product.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
      product.updatedAt = nowIso();
    }
  });
  refresh("/", "/shop", "/admin/products");
}

export async function saveCollection(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) redirect("/admin/collections?error=Give%20the%20collection%20a%20name.");

  await mutateStore((store) => {
    const existing = store.collections.find((collection) => collection.id === id);
    const values = {
      name,
      nameAr: String(formData.get("nameAr") ?? "") || undefined,
      slug: String(formData.get("slug") || slugify(name)),
      tagline: String(formData.get("tagline") ?? "") || undefined,
      taglineAr: String(formData.get("taglineAr") ?? "") || undefined,
      description: String(formData.get("description") ?? "") || undefined,
      descriptionAr: String(formData.get("descriptionAr") ?? "") || undefined,
      image: String(formData.get("image") ?? "") || undefined,
      palette: (String(formData.get("palette") ?? "brand") as "brand" | "burgundy" | "emerald") || "brand",
      featured: formData.get("featured") === "on",
      editorial: formData.get("editorial") === "on",
    };
    if (existing) {
      Object.assign(existing, values);
    } else {
      store.collections.push({
        id: newId("col"),
        position: store.collections.length + 1,
        ...values,
      });
    }
  });
  refresh("/", "/collections", "/admin/collections");
  redirect("/admin/collections?saved=1");
}

export async function saveCategory(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) redirect("/admin/categories?error=Give%20the%20category%20a%20name.");

  await mutateStore((store) => {
    const existing = store.categories.find((category) => category.id === id);
    const values = {
      name,
      slug: String(formData.get("slug") || slugify(name)),
      tagline: String(formData.get("tagline") ?? "") || undefined,
      icon: String(formData.get("icon") ?? "") || undefined,
    };
    if (existing) {
      Object.assign(existing, values);
    } else {
      store.categories.push({
        id: newId("cat"),
        position: store.categories.length + 1,
        featured: true,
        ...values,
      });
    }
  });
  refresh("/", "/shop", "/admin/categories");
  redirect("/admin/categories?saved=1");
}

export async function updateOrder(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const paymentStatus = String(formData.get("paymentStatus") ?? "");

  await mutateStore((store) => {
    const order = store.orders.find((item) => item.id === id);
    if (!order) return;
    if (status) order.status = status as typeof order.status;
    if (paymentStatus) order.paymentStatus = paymentStatus as typeof order.paymentStatus;
    order.updatedAt = nowIso();
  });
  refresh("/admin/orders");
}

export async function saveArticle(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  if (title.length < 4) redirect("/admin/journal?error=Give%20the%20article%20a%20title.");
  if (content.length < 40) redirect("/admin/journal?error=The%20article%20body%20needs%20more%20text.");

  await mutateStore((store) => {
    const existing = store.articles.find((article) => article.id === id);
    const values = {
      title,
      slug: String(formData.get("slug") || slugify(title)),
      excerpt: String(formData.get("excerpt") ?? ""),
      content,
      category: String(formData.get("category") ?? "Studio notes"),
      image: String(formData.get("image") ?? "") || undefined,
      imageAlt: String(formData.get("imageAlt") ?? "") || undefined,
      readingTime: Number(formData.get("readingTime") ?? 4) || 4,
      status: (String(formData.get("status") ?? "DRAFT") as "DRAFT" | "PUBLISHED"),
      featured: formData.get("featured") === "on",
      seoTitle: String(formData.get("seoTitle") ?? "") || undefined,
      seoDescription: String(formData.get("seoDescription") ?? "") || undefined,
      updatedAt: nowIso(),
    };
    if (existing) {
      Object.assign(existing, values);
    } else {
      store.articles.push({
        id: newId("art"),
        publishedAt: nowIso(),
        ...values,
      });
    }
  });
  refresh("/journal", "/admin/journal");
  redirect("/admin/journal?saved=1");
}

export async function saveCampaign(formData: FormData) {
  await guard();
  const key = String(formData.get("key") ?? "");
  await mutateStore((store) => {
    const campaign = store.campaigns.find((item) => item.key === key);
    // Arabic fields are stored empty rather than as "" so the storefront's
    // `||` fallback to the English copy works on a falsy value.
    const values = {
      eyebrow: String(formData.get("eyebrow") ?? "") || undefined,
      eyebrowAr: String(formData.get("eyebrowAr") ?? "") || undefined,
      title: String(formData.get("title") ?? ""),
      titleAr: String(formData.get("titleAr") ?? "") || undefined,
      copy: String(formData.get("copy") ?? "") || undefined,
      copyAr: String(formData.get("copyAr") ?? "") || undefined,
      ctaLabel: String(formData.get("ctaLabel") ?? "") || undefined,
      ctaLabelAr: String(formData.get("ctaLabelAr") ?? "") || undefined,
      ctaHref: String(formData.get("ctaHref") ?? "") || undefined,
      image: String(formData.get("image") ?? "") || undefined,
      active: formData.get("active") === "on",
    };
    if (campaign) Object.assign(campaign, values);
    else store.campaigns.push({ id: newId("cmp"), key, ...values });
  });
  refresh("/", "/admin/content");
  redirect("/admin/content?saved=1");
}

export async function saveSettings(formData: FormData) {
  await guard();
  const entries = [...formData.entries()].filter(([key]) => key.startsWith("setting."));
  await mutateStore((store) => {
    for (const [key, value] of entries) {
      const settingKey = key.replace("setting.", "");
      const existing = store.settings.find((setting) => setting.key === settingKey);
      if (existing) existing.value = String(value);
      else store.settings.push({ key: settingKey, value: String(value) });
    }
  });
  refresh("/", "/contact", "/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function updateEnquiryStatus(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "NEW");
  await mutateStore((store) => {
    const enquiry = store.enquiries.find((item) => item.id === id);
    if (enquiry) enquiry.status = status as typeof enquiry.status;
  });
  refresh("/admin/enquiries");
}

export async function deleteSubscriber(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  await mutateStore((store) => {
    store.subscribers = store.subscribers.filter((subscriber) => subscriber.id !== id);
  });
  refresh("/admin/subscribers");
}

export async function deleteArticle(formData: FormData) {
  await guard();
  const id = String(formData.get("id") ?? "");
  await mutateStore((store) => {
    store.articles = store.articles.filter((article) => article.id !== id);
  });
  refresh("/journal", "/admin/journal");
  redirect("/admin/journal?deleted=1");
}
