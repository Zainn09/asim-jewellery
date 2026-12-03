import { NextResponse } from "next/server";
import { loadStore, publishedProducts, storeInfo } from "@/lib/db";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Deployment health check.
 *
 * Answers the questions that decide whether a deploy actually works: which
 * storage is active, whether the catalogue loads, and what origin the site
 * thinks it has. Exposes no secrets.
 */
export async function GET() {
  let storage: { kind: string; description: string } | { kind: "error"; description: string };
  let productCount = 0;

  try {
    const info = await storeInfo();
    const store = await loadStore();
    productCount = publishedProducts(store).length;
    storage = { kind: info.kind, description: info.description };
  } catch (error) {
    storage = { kind: "error", description: (error as Error).message };
  }

  const secretConfigured = Boolean(
    process.env.AUTH_SECRET && process.env.AUTH_SECRET !== "change-me-to-a-long-random-string",
  );

  return NextResponse.json(
    {
      ok: storage.kind !== "error",
      siteUrl: siteUrl(),
      storage,
      catalogue: { publishedProducts: productCount },
      configuration: {
        authSecret: secretConfigured ? "configured" : "missing",
        checkoutMode: process.env.CHECKOUT_MODE ?? "manual",
        gtm: process.env.NEXT_PUBLIC_GTM_ID ? "configured" : "missing",
        googleVerification: process.env.GOOGLE_SITE_VERIFICATION ? "configured" : "missing",
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
