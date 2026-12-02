import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateStore, newId, nowIso } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2, "Please tell us your name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  subject: z.string().trim().min(2, "Add a subject.").max(120),
  message: z.string().trim().min(12, "A little more detail helps us reply properly.").max(2000),
  orderRef: z.string().trim().max(40).optional().or(z.literal("")),
  // Honeypot: real people never fill this.
  website: z.string().max(0).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form.", field: parsed.error.issues[0]?.path?.[0] },
      { status: 422 },
    );
  }

  await mutateStore((store) => {
    store.enquiries.unshift({
      id: newId("enq"),
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      subject: parsed.data.subject,
      message: parsed.data.orderRef
        ? `${parsed.data.message}\n\nOrder reference: ${parsed.data.orderRef}`
        : parsed.data.message,
      orderRef: parsed.data.orderRef || undefined,
      status: "NEW",
      createdAt: nowIso(),
    });
  });

  return NextResponse.json({
    message: "Thank you — the studio has your note and will reply within one working day.",
  });
}
