import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loadStore } from "@/lib/db";
import { createSession } from "@/lib/auth";

/**
 * JSON login endpoint used by the console form. The cookie is httpOnly and
 * signed; nothing about the session is readable from client JS.
 */
const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 422 });
  }

  const store = await loadStore();
  const admin = store.admins.find((user) => user.email.toLowerCase() === parsed.data.email.toLowerCase());
  const hash = admin?.passwordHash ?? "$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalid";
  const valid = await bcrypt.compare(parsed.data.password, hash);

  if (!admin || !valid) {
    return NextResponse.json({ error: "Those credentials do not match a studio account." }, { status: 401 });
  }

  await createSession(admin);
  return NextResponse.json({ ok: true, name: admin.name, role: admin.role });
}
