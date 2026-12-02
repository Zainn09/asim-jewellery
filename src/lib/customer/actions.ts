"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loadStore, mutateStore, newId, nowIso } from "@/lib/db";
import { createCustomerSession, destroyCustomerSession, getCustomer } from "@/lib/auth";

/**
 * Customer account actions.
 *
 * Registration, sign-in and address book all run on the server so passwords are
 * only ever handled as bcrypt hashes and never leave the store.
 */

const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address.");

const registerSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name.").max(80),
  email: emailSchema,
  password: z.string().min(8, "Use at least 8 characters.").max(200),
});

export async function registerCustomer(_prev: string | null, formData: FormData): Promise<string | null> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Check your details.";
  }

  const store = await loadStore();
  if (store.customers.some((customer) => customer.email === parsed.data.email)) {
    return "An account already exists for that email. Sign in instead.";
  }

  const now = nowIso();
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const created = await mutateStore((draft) => {
    const customer = {
      id: newId("cus"),
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      addresses: [],
      createdAt: now,
      updatedAt: now,
    };
    draft.customers.push(customer);
    return customer;
  });

  await createCustomerSession(created);
  redirect("/account");
}

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
});

export async function loginCustomer(_prev: string | null, formData: FormData): Promise<string | null> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Check your details.";
  }

  const store = await loadStore();
  const customer = store.customers.find((entry) => entry.email === parsed.data.email);

  // Compare against a throwaway hash when the email is unknown so the response
  // time does not reveal which accounts exist.
  const hash = customer?.passwordHash ?? "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv";
  const matches = await bcrypt.compare(parsed.data.password, hash).catch(() => false);

  if (!customer || !matches) {
    return "Those details do not match an account.";
  }

  await createCustomerSession(customer);
  const next = String(formData.get("next") ?? "/account");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/account");
}

export async function logoutCustomer() {
  await destroyCustomerSession();
  redirect("/");
}

const addressSchema = z.object({
  label: z.string().trim().min(1, "Give the address a name, e.g. Home.").max(40),
  name: z.string().trim().min(2, "Enter the recipient's name.").max(80),
  line1: z.string().trim().min(4, "Enter the street address.").max(120),
  line2: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2, "Enter the city.").max(60),
  region: z.string().trim().max(60).optional().default(""),
  postalCode: z.string().trim().max(20).optional().default(""),
  country: z.string().trim().min(2).max(60).default("Pakistan"),
  phone: z.string().trim().max(30).optional().default(""),
  isDefault: z.boolean().optional().default(false),
});

export async function saveAddress(_prev: string | null, formData: FormData): Promise<string | null> {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/addresses");

  const parsed = addressSchema.safeParse({
    label: formData.get("label"),
    name: formData.get("name"),
    line1: formData.get("line1"),
    line2: formData.get("line2") ?? "",
    city: formData.get("city"),
    region: formData.get("region") ?? "",
    postalCode: formData.get("postalCode") ?? "",
    country: formData.get("country") ?? "Pakistan",
    phone: formData.get("phone") ?? "",
    isDefault: formData.get("isDefault") === "on",
  });
  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Check the address.";
  }

  const editingId = String(formData.get("id") ?? "");
  const now = nowIso();

  await mutateStore((draft) => {
    const target = draft.customers.find((entry) => entry.id === customer.id);
    if (!target) return;
    const address = {
      id: editingId || newId("adr"),
      ...parsed.data,
      line2: parsed.data.line2 || undefined,
      region: parsed.data.region || undefined,
      postalCode: parsed.data.postalCode || undefined,
      phone: parsed.data.phone || undefined,
    };
    if (parsed.data.isDefault) {
      for (const existing of target.addresses) existing.isDefault = false;
    }
    const index = target.addresses.findIndex((entry) => entry.id === editingId);
    if (index >= 0) target.addresses[index] = address;
    else target.addresses.push({ ...address, isDefault: parsed.data.isDefault || target.addresses.length === 0 });
    target.updatedAt = now;
  });

  redirect("/account/addresses?saved=1");
}

export async function deleteAddress(formData: FormData) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/addresses");
  const id = String(formData.get("id") ?? "");
  await mutateStore((draft) => {
    const target = draft.customers.find((entry) => entry.id === customer.id);
    if (!target) return;
    target.addresses = target.addresses.filter((entry) => entry.id !== id);
    if (target.addresses.length && !target.addresses.some((entry) => entry.isDefault)) {
      target.addresses[0].isDefault = true;
    }
  });
  redirect("/account/addresses?removed=1");
}

export async function setDefaultAddress(formData: FormData) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in?next=/account/addresses");
  const id = String(formData.get("id") ?? "");
  await mutateStore((draft) => {
    const target = draft.customers.find((entry) => entry.id === customer.id);
    if (!target) return;
    for (const address of target.addresses) address.isDefault = address.id === id;
    target.updatedAt = nowIso();
  });
  redirect("/account/addresses?saved=1");
}
