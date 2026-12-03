import { NextResponse } from "next/server";
import { z } from "zod";
import { mutateStore, newId, nowIso } from "@/lib/db";
import { StoreReadOnlyError } from "@/lib/db/store";

const schema = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address." }),
  source: z.string().trim().max(40).default("footer"),
});

/** One subscriber record per address — re-subscribing is acknowledged, not duplicated. */
/** A read-only deployment should say so, not return a filesystem stack trace. */
function readOnlyResponse() {
  return NextResponse.json(
    {
      error:
        "This deployment is running on a read-only catalogue, so this could not be saved. " +
        "Connect a database (DB_DRIVER=pg or mongo) — see the README.",
      code: "STORE_READ_ONLY",
    },
    { status: 503 },
  );
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      },
      { status: 422 },
    );
  }

  const email = parsed.data.email.toLowerCase();

  let result: { duplicate: boolean };
  try {
    result = await mutateStore((store) => {
      if (store.subscribers.some((subscriber) => subscriber.email === email)) {
        return { duplicate: true };
      }
      store.subscribers.push({
        id: newId("sub"),
        email,
        source: parsed.data.source,
        subscribedAt: nowIso(),
      });
      return { duplicate: false };
    });
  } catch (error) {
    if (error instanceof StoreReadOnlyError) return readOnlyResponse();
    throw error;
  }

  return NextResponse.json({
    message: result.duplicate
      ? "You’re already on the list."
      : "You’re on the list.",
    duplicate: result.duplicate,
  });
}
