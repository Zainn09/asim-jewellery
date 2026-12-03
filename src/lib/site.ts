/**
 * The site's own origin, resolved in one place.
 *
 * Every deployment target has a different idea of its URL, and a wrong value
 * here poisons canonicals, the sitemap, robots and Open Graph at once — which
 * matters because Vercel issues a new hostname per deployment.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_SITE_URL   — set this in production for a custom domain
 *   2. VERCEL_PROJECT_PRODUCTION_URL — the stable production host
 *   3. VERCEL_URL             — the current deployment's host
 *   4. localhost, for local work
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const vercel =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/$/, "")}`;

  return "http://localhost:3000";
}

/**
 * Session signing key.
 *
 * A missing secret must never silently fall back to a public constant in
 * production: that would let anyone forge an admin cookie. In production we
 * generate a per-process key instead, which is still not ideal (sessions drop
 * on redeploy) but cannot be guessed — and the console flags it loudly.
 */
let generatedSecret: Uint8Array<ArrayBuffer> | null = null;

/** True when the deployment has no fixed AUTH_SECRET and is signing per-process. */
export function secretIsEphemeral(): boolean {
  const configured = process.env.AUTH_SECRET?.trim();
  const usable = Boolean(configured && configured !== "change-me-to-a-long-random-string");
  return !usable && process.env.NODE_ENV === "production";
}

export function authSecret(): Uint8Array<ArrayBuffer> {
  if (!secretIsEphemeral()) {
    return new TextEncoder().encode(process.env.AUTH_SECRET?.trim() ?? "dev-only-insecure-secret");
  }


  if (process.env.NODE_ENV === "production") {
    if (!generatedSecret) {
      const bytes = new Uint8Array(32) as Uint8Array<ArrayBuffer>;
      crypto.getRandomValues(bytes);
      generatedSecret = bytes;
      console.warn(
        "[auth] AUTH_SECRET is not set. Sessions are signed with a per-process key, " +
          "so every deploy signs everyone out. Set AUTH_SECRET in the deployment environment.",
      );
    }
    return generatedSecret;
  }

  return new TextEncoder().encode("dev-only-insecure-secret");
}
