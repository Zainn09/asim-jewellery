import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { loadStore } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { secretIsEphemeral } from "@/lib/site";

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

  // Without AUTH_SECRET every serverless instance signs with its own key, so a
  // cookie issued by one instance is rejected by the next. Refuse politely with
  // the actual fix instead of letting the console bounce between states.
  if (secretIsEphemeral()) {
    return NextResponse.json(
      {
        error:
          "AUTH_SECRET is not set for this deployment, so the console cannot keep you signed in. " +
          "Add AUTH_SECRET in the hosting environment (any long random string) and redeploy.",
        code: "AUTH_SECRET_MISSING",
      },
      { status: 503 },
    );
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
