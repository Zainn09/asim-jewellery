import { NextResponse, type NextRequest } from "next/server";

/**
 * Real 404 status for retired dynamic resources.
 *
 * When a `[slug]` segment resolves to notFound() after streaming has begun,
 * Next keeps the HTTP status at 200. The body and `noindex` meta are correct,
 * but crawlers record a soft 404. This proxy checks existence before the app
 * responds and returns the branded not-found document with a genuine 404.
 */
const NOT_FOUND_HTML = `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="robots" content="noindex"/>
<title>Page not found · Asim Jewellery Studio</title>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link rel="preload" href="/fonts/cormorant-garamond-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin/>
<link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin/>
<style>
  @font-face{font-family:"Cormorant Garamond Variable";font-style:normal;font-display:swap;font-weight:300 700;src:url("/fonts/cormorant-garamond-latin-wght-normal.woff2") format("woff2-variations")}
  @font-face{font-family:"Manrope Variable";font-style:normal;font-display:swap;font-weight:200 800;src:url("/fonts/manrope-latin-wght-normal.woff2") format("woff2-variations")}
  :root{--bg:#f5f0e6;--ink:#202020;--muted:#6b645a;--accent:#a78345;--line:rgba(32,32,32,.14);--btn-bg:#202020;--btn-ink:#f5f0e6}
  html.dark{--bg:#111;--ink:#f5f0e6;--muted:#a8a294;--accent:#d6b779;--line:rgba(245,240,230,.16);--btn-bg:#f5f0e6;--btn-ink:#111}
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:var(--bg);color:var(--ink);
    font-family:"Manrope Variable",system-ui,sans-serif;padding:24px;text-align:center;flex-direction:column;gap:0}
  .mark{width:64px;color:var(--accent)}
  .eyebrow{margin:26px 0 12px;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}
  h1{font-family:"Cormorant Garamond Variable",serif;font-weight:300;font-size:clamp(2rem,5vw,3.4rem);line-height:1.02;
    letter-spacing:-.01em;margin:0;max-width:18ch}
  p{max-width:44ch;color:var(--muted);line-height:1.75;font-size:15px;margin:18px 0 0}
  .actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:30px}
  a.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 24px;border:1px solid var(--line);
    color:var(--ink);text-decoration:none;font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase}
  a.primary{background:var(--btn-bg);color:var(--btn-ink);border-color:var(--btn-bg)}
  a.btn:hover{border-color:var(--accent);color:var(--accent)}
  a.primary:hover{background:var(--accent);border-color:var(--accent);color:#14110b}
</style>
<script>
  (function () {
    try {
      var stored = localStorage.getItem("ajs.theme");
      var system = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      var theme = stored === "light" || stored === "dark" ? stored : stored === "system" ? system : system;
      document.documentElement.classList.toggle("dark", theme === "dark");
    } catch (e) {}
  })();
</script>
</head>
<body>
  <svg class="mark" viewBox="0 0 520 520" fill="none" aria-hidden="true">
    <path d="M260 8 512 260 260 512 8 260Z" stroke="currentColor" stroke-opacity=".55" stroke-width="2.4"/>
    <path d="M260 30 490 260 260 490 30 260Z" stroke="currentColor" stroke-opacity=".28" stroke-width=".9"/>
    <path d="M198.7 430 260 203.5 321.3 430h-18.4l-10.6-24.2h-64.6L217.1 430z" fill="currentColor"/>
    <path d="M410.8 300c-2.4-12.5-11.6-21.4-25.7-21.4-15.2 0-26.8 10.7-26.8 24.2 0 11.9 7.1 19 22.4 22.6l12.7 3c11.4 2.6 16.3 6.2 16.3 13.4 0 8.4-7.3 14-18.4 14-11.2 0-18.6-5.4-20.6-15.1h-8.9c2 14.1 12.6 22.9 29.4 22.9 16 0 27.4-9.2 27.4-22.6 0-11.5-7-18.6-21.9-22.1l-12.4-2.9c-11.8-2.7-17.1-6.5-17.1-13.9 0-8 7.4-13.7 17.7-13.7 10.1 0 17.1 5.2 18.7 13.6z" fill="currentColor"/>
  </svg>
  <p class="eyebrow">404 — not found</p>
  <h1>This page has left the studio.</h1>
  <p>The link may be old, or the piece may have been retired. Everything currently available is a few steps away.</p>
  <div class="actions">
    <a class="btn primary" href="/shop">Shop all jewellery</a>
    <a class="btn" href="/">Return home</a>
  </div>
</body>
</html>`;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /products on its own is easy to type by hand or to trim from a link, and
  // there is no index page for it — the shop is the equivalent listing.
  // Collections and Journal do have their own index pages, so they are left alone.
  if (/^\/products\/?$/.test(pathname)) {
    return NextResponse.redirect(new URL("/shop", request.url), 308);
  }

  const match = pathname.match(/^\/(products|collections|journal|pages)\/([^/]+)\/?$/);
  if (!match) return NextResponse.next();

  const [, section, slug] = match;

  try {
    const { loadStore, publishedProducts, publishedArticles } = await import("@/lib/db");
    const { EDITORIAL_PAGES } = await import("@/data/pages");
    const store = await loadStore();

    const exists =
      section === "products"
        ? publishedProducts(store).some((product) => product.slug === slug)
        : section === "collections"
          ? store.collections.some((collection) => collection.slug === slug)
          : section === "journal"
            ? publishedArticles(store).some((article) => article.slug === slug)
            : EDITORIAL_PAGES.some((page) => page.slug === slug);

    if (!exists) {
      return new NextResponse(NOT_FOUND_HTML, {
        status: 404,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "x-robots-tag": "noindex",
          "cache-control": "no-store",
        },
      });
    }
  } catch {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/products/:path*", "/collections/:path*", "/journal/:path*", "/pages/:path*"],
};
