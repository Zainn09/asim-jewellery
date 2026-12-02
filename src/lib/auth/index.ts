/**
 * Session handling for the studio console.
 *
 * A signed, httpOnly cookie carries the admin id + expiry. Signing uses
 * HMAC-SHA256 over the payload with AUTH_SECRET, via Web Crypto so the same
 * code runs on the Node and Edge runtimes without extra dependencies.
 */

import { cookies } from "next/headers";
import { loadStore } from "@/lib/db";
import type { AdminUser } from "@/lib/store-types";

export const SESSION_COOKIE = "ajs_session";
const SESSION_DAYS = 7;

const encoder = new TextEncoder();

function secret() {
  return encoder.encode(process.env.AUTH_SECRET || "dev-only-insecure-secret");
}

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function sign(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    secret(),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

export interface SessionPayload {
  sub: string;
  email: string;
  role: AdminUser["role"];
  exp: number;
}

export async function createSession(user: AdminUser) {
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + SESSION_DAYS * 864e5,
  };
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await sign(body);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${body}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

async function verify(token: string): Promise<SessionPayload | null> {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = await sign(body);
  if (expected !== signature) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(body))) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Read the signed session, then confirm the admin still exists in the store. */
export async function getSession(): Promise<{ admin: AdminUser; payload: SessionPayload } | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verify(token);
  if (!payload) return null;
  const store = await loadStore();
  const admin = store.admins.find((user) => user.id === payload.sub);
  if (!admin) return null;
  return { admin, payload };
}

export async function requireSession() {
  const session = await getSession();
  if (!session) return null;
  return session;
}
