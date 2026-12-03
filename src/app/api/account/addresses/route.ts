import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";

/** Returns the signed-in customer's saved addresses; an empty list when signed out. */
export async function GET() {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ addresses: [] }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(
    { addresses: customer.addresses },
    { headers: { "Cache-Control": "no-store" } },
  );
}
