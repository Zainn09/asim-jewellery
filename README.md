# ASIM JEWELLERY STUDIO

A complete luxury jewellery e-commerce storefront and studio console, built as a real
application rather than a visual prototype. Every navigation item, filter, cart action,
form and admin screen is wired to the same live data store.

```
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4
React Three Fiber (3D atelier) · Zod · bcrypt · PostgreSQL / MongoDB / file drivers
```

---

## Quick start

```bash
npm install
cp .env.example .env      # defaults work as-is for local development
npm run dev               # http://localhost:3000
```

The first request seeds the launch catalogue into `data/store.json`, so the storefront is
populated immediately — no database required to look around.

**Studio console:** <http://localhost:3000/admin>

| | |
|---|---|
| Email | `admin@asimjewellery.com` |
| Password | `AsimStudio2026!` |

> Change this password before deploying anything public:
> `npm run db:add-admin` (it updates the hash in place).

---

## What is inside

### Storefront (`src/app/(site)`)

| Route | What it does |
|---|---|
| `/` | Cinematic hero, collection grid, merchandising tabs, 3D atelier, brand story, gifting campaign, meaning-based discovery, service promises, journal, newsletter |
| `/shop` | Faceted listing — category, collection, material, gemstone, colour, occasion, edit, availability, price, search, sort, pagination, mobile filter drawer |
| `/products/[slug]` | Gallery with zoom + full-screen viewer, variants, stock-aware quantity, add to bag / buy now, wishlist, six detail panels, reviews, related pieces, sticky mobile buy bar |
| `/collections`, `/collections/[slug]` | Editorial collection index and per-collection pages with live counts |
| `/gifting` | Occasion-filtered gift edit with a three-step explainer |
| `/journal`, `/journal/[slug]` | Filterable journal, article template, related stories |
| `/cart`, `/checkout`, `/checkout/success` | Full-page bag, delivery + payment method, real order creation |
| `/wishlist`, `/account` | Device-persistent wishlist and an honest account hub |
| `/search` | Server-rendered search results with empty states |
| `/pages/[slug]` | Our Story, Craftsmanship, Materials & Care, Shipping & Returns, Privacy, Terms |
| `/faqs`, `/contact` | Grouped FAQ with structured data; contact form writing to the store |

### Studio console (`src/app/admin`)

Overview dashboard, products (create/edit/delete, publish toggle, variants, media),
an image library, collections, categories, orders (fulfilment + payment state), journal
articles with SEO fields, homepage campaign slots, enquiries, subscribers with CSV
export, and store settings. Every change writes to the configured database and
revalidates the storefront.

#### Adding product photographs

**Console → Images** takes files straight from the machine you are working on — no FTP,
no `/public` copy step. Each upload is processed on the server before it is stored:

| Step | What happens |
| --- | --- |
| Browser | Resizes anything over 1600px to a WebP so a phone photo uploads as ~300 KB |
| Server | Re-reads the bytes, corrects orientation, caps the long edge at 1200px, flattens transparency onto white, strips EXIF (including GPS), encodes WebP at quality 82 |
| Storage | Only the processed image is kept — one per upload, held in the active database driver |

A 6.7 MB camera photo lands at roughly 177 KB, about 97% smaller, and the original is
never written anywhere. Images are served from `/api/media/<id>` with a one-year
immutable cache header, so a product grid references a short URL instead of inlining
the binary into the page.

**Console → Products** then offers *Choose from library*: pick a thumbnail, add alt
text, and the media line is written for you. Alt text edited in the library
propagates to every product using that image. An image still attached to a product
cannot be deleted, so a live page can never lose its photograph.

The library is budgeted at 40 MB and the uploader refuses once that is reached,
deleting unused images to free space. Because uploads are stored in the database
rather than the filesystem, they work on hosts with a read-only disk (Vercel) as
soon as `DB_DRIVER=pg` or `mongo` is configured. On the plain file driver they work
locally and the action returns a plain explanation instead of failing when the
filesystem is read-only.

### The two signature experiences

1. **The Jewellery Atelier** — a procedurally generated 3D ring (no GLB download) with four
   metal finishes, four stone options, three lighting environments, orbit/zoom, camera reset
   and a photographic fallback that loads the scene only when asked.
2. **The Meaning Behind the Piece** — a two-step, rule-based discovery flow that scores real
   catalogue pieces by occasion, collection and colour. No forced signup, no fake AI claims.

---

## Database setup

Three drivers implement the same interface, so application code never changes. Choose one
with `DB_DRIVER` in `.env`.

| `DB_DRIVER` | Storage | Best for |
|---|---|---|
| `file` *(default)* | `data/store.json` | Local development, previews, single-server deployments |
| `pg` | PostgreSQL, one table of JSONB documents | Production, managed Postgres (Neon, Supabase, RDS) |
| `mongo` | MongoDB, one document per collection | Production on Atlas or a self-hosted replica set |

The document model (`src/lib/store-types.ts`) is identical for all three, so you can move
between them with `export` / `import` without touching a line of code.

### Option A — PostgreSQL (recommended)

1. **Create a database and a user**

   ```sql
   CREATE USER asim WITH PASSWORD 'choose-a-strong-password';
   CREATE DATABASE asim_jewellery OWNER asim;
   ```

2. **Point the app at it** — edit `.env`:

   ```env
   DB_DRIVER="pg"
   DATABASE_URL="postgresql://asim:choose-a-strong-password@localhost:5432/asim_jewellery"
   ```

   For a managed provider, paste the connection string it gives you. If the provider
   requires SSL and your client already negotiates it, leave it as-is; add `PGSSL=disable`
   only when connecting to a local server that refuses SSL.

3. **Create the schema and seed the catalogue**

   ```bash
   npm run db:init      # creates ajs_documents and writes the launch catalogue
   npm run db:status    # confirms the driver and row counts
   ```

   The table is created automatically on first use, but `db:init` does it explicitly and
   reports errors clearly.

4. **Docker one-liner** if you do not have Postgres installed:

   ```bash
   docker run -d --name ajs-postgres \
     -e POSTGRES_USER=asim -e POSTGRES_PASSWORD=asim -e POSTGRES_DB=asim_jewellery \
     -p 5432:5432 postgres:16
   ```

### Option B — MongoDB

1. **Create a database** (Atlas, or locally):

   ```bash
   docker run -d --name ajs-mongo -p 27017:27017 mongo:7
   ```

2. **Point the app at it** — edit `.env`:

   ```env
   DB_DRIVER="mongo"
   MONGODB_URI="mongodb://127.0.0.1:27017"
   MONGODB_DB="asim_jewellery"
   ```

   On Atlas use the SRV string, and allow your server's IP in the Atlas network settings:

   ```env
   MONGODB_URI="mongodb+srv://studio:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority"
   ```

3. **Seed it**

   ```bash
   npm run db:init
   npm run db:status
   ```

### Option C — File store (no setup)

```env
DB_DRIVER="file"
```

Data lives in `data/store.json` (git-ignored). `npm run db:reset` restores the launch
catalogue at any time.

### Moving data between drivers

```bash
# with DB_DRIVER="file"
npm run db:export                 # → data/export-YYYY-MM-DD.json

# switch DB_DRIVER and DATABASE_URL / MONGODB_URI, then:
node scripts/db.mjs import data/export-2026-12-01.json
```

### Admin accounts

```bash
npm run db:add-admin              # prompts for email, name and password
ADMIN_EMAIL=owner@studio.com ADMIN_NAME="Asim" ADMIN_PASSWORD="long-password" npm run db:add-admin
```

Passwords are stored as bcrypt hashes. Sessions are signed httpOnly cookies (7 days), and
`AUTH_SECRET` must be set to a long random string in production — changing it invalidates
every existing session.

---

## Environment reference

| Variable | Purpose |
|---|---|
| `DB_DRIVER` | `file` \| `pg` \| `mongo` |
| `DATABASE_URL` | PostgreSQL connection string (`DB_DRIVER=pg`) |
| `PGSSL` | Set to `disable` to force SSL off for local Postgres |
| `MONGODB_URI`, `MONGODB_DB` | MongoDB connection (`DB_DRIVER=mongo`) |
| `AUTH_SECRET` | HMAC key for the admin session cookie — required in production |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap and Open Graph |
| `CHECKOUT_MODE` | `manual` (default) — records orders and takes payment on delivery or by invoice |
| `STUDIO_EMAIL`, `STUDIO_PHONE` | Optional contact overrides |

**Payment:** the storefront never collects card details. `manual` is the only implemented
mode — an order is recorded, stock is reserved, and the studio confirms by hand. To take
cards later, connect a hosted checkout (Stripe Checkout, PayFast, Safepay) where the order
is created in `src/app/api/orders/route.ts` and redirect the browser to the provider. Do not
add a card form to this storefront.

---

## Deploying to Vercel

**The branch matters as much as the code.** Vercel builds `main` by default. If your work is on
a session branch, either merge it into `main` or set Project → Settings → Git → Production
Branch to that branch. A deploy of a branch without `package.json` produces Vercel's own
`404 NOT_FOUND`, not the site's not-found page — check which one you are seeing:

| What you see | Whose page | Meaning |
|---|---|---|
| "This page has left the studio." | this app | The app is running; that URL genuinely has nothing |
| `404 NOT_FOUND` with a `bom1::` id | Vercel's edge | **No working deployment** — wrong branch, failed build, or no project |

**Environment variables** (Project → Settings → Environment Variables):

| Key | Required | Notes |
|---|---|---|
| `AUTH_SECRET` | yes | Any long random string. Without it the console refuses sign-in rather than letting sessions drop between serverless instances |
| `NEXT_PUBLIC_SITE_URL` | no | Set once you have a custom domain; otherwise Vercel's own URL is detected |
| `DB_DRIVER` | no | `file` by default; see the storage note below |
| `NEXT_PUBLIC_GTM_ID` | no | Inlined at build time — redeploy after changing it |
| `GOOGLE_SITE_VERIFICATION` | no | Search Console |

**Storage on serverless.** Vercel's filesystem is read-only. The file driver detects this,
serves the bundled catalogue from memory and keeps every page working, but anything that
*writes* — orders, enquiries, newsletter sign-ups, console edits — returns
`503 STORE_READ_ONLY` with an explanation instead of crashing. For a shop taking real orders,
connect Postgres (`DB_DRIVER=pg` + `DATABASE_URL`) or MongoDB, run `npm run db:init` once
against it, and redeploy.

**Check a deployment** with `GET /api/health` — it reports the active driver, whether it is
writable, how many products are published, and which settings are still missing.

## Analytics and search verification

Three independent things, each optional and each silent when unconfigured:

| Piece | Where it comes from | Renders |
|---|---|---|
| Vercel Web Analytics | `<Analytics />` in `src/app/layout.tsx` | `/_vercel/insights/script.js`, client-side |
| Vercel Speed Insights | `<SpeedInsights />` in the same file | `/_vercel/speed-insights/script.js`, client-side |
| Google Tag Manager | `NEXT_PUBLIC_GTM_ID` | `gtm.js?id=…` plus the noscript iframe, server-side |
| Google Analytics 4 | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `gtag.js`, server-side |
| Search Console | `GOOGLE_SITE_VERIFICATION` | `<meta name="google-site-verification">` |

**Two things that catch people out**

1. **Tag Manager is not Analytics.** Setting `GTM-W3ZHK8ZM` only loads the container; the
   GA4 tag still has to be *published* inside Tag Manager (or set
   `NEXT_PUBLIC_GA_MEASUREMENT_ID`). If you use both, you will double-count pageviews — pick one.
2. **The Vercel tags attach in the browser, not in the HTML.** View source will never show
   them; check the Network tab for the `_vercel` requests, and check they are switched on in
   the Vercel dashboard (Project → Analytics / Speed Insights → Enable). "Displays in the
   dashboard" and "serves a script" are separate switches.

`NEXT_PUBLIC_*` values are inlined at build time, so changing them requires a redeploy.
`GOOGLE_SITE_VERIFICATION` is read at render time.

## Currency and language

The store trades in **Omani rials** and speaks **Arabic and English**.

### Money

Prices are stored as whole **baisa** — 1 rial is 1000 baisa, so `13500` is
`13.500 OMR`. Integers keep cart arithmetic exact; a rial is the one currency
where rounding to whole numbers would visibly lose money.

Formatting lives in `src/lib/currency.ts` and always prints three decimals.
`formatPrice(baisa, locale)` takes the active language, so Arabic shows
Arabic-Indic digits (`‏٢٠٫٠٠٠ ر.ع.‏`) while English shows `20.000 OMR`.

The launch catalogue was originally priced in rupees. It was converted once by
`scripts/convert-currency.mjs`, which applies a rate and rounds to a figure a
jeweller would actually print rather than leaving 11.937 on a label:

```
node scripts/convert-currency.mjs data/store.json
```

Safe to re-run: it stamps the file `"currency": "OMR"` and refuses to convert
twice. Change the rate at the top of the script and re-run on a fresh export to
re-price. Delivery is 500 baisa flat, free above 20.000 OMR.

### Language

`en` and `ar` are both first-class. Arabic renders right-to-left with its own
typefaces — **Amiri** for display, **Noto Sans Arabic** for interface — both
self-hosted and subset by `unicode-range`, so an English visitor never
downloads either.

Resolution order, per request, in `src/lib/i18n/locale.ts`:

1. the `ajs.locale` cookie, set when someone uses the switcher (one year)
2. the browser's `Accept-Language` — an Arabic-language visitor to an Omani
   shop should not have to hunt for a toggle
3. English

There is deliberately **no `/ar/` path prefix**. For a thirteen-piece catalogue
that would double the sitemap and split SEO across two near-identical trees.
URLs stay canonical and the language lives in `<html lang>` and `<html dir>`.

Copy lives in `src/lib/i18n/messages.ts`. The Arabic object is typed against the
English one, so adding a string and forgetting to translate it fails the build
instead of rendering a blank space.

```
const { t, price, locale } = useI18n();        // client components
const { t, price, locale } = await getI18n();  // server components
```

Catalogue content — product names, collection names, journal articles — is
database content and stays in English. Banner copy can be translated per slot
in **Console → Content**; an empty Arabic field falls back to the English.

Two things are stripped under `dir="rtl"` and should stay that way:
`letter-spacing` (it physically breaks the joins between Arabic letters) and
italic serif accents (Arabic is never italicised).

## Design system

- **Type** — Cormorant Garamond (display) and Manrope (interface) for Latin; Amiri and Noto
  Sans Arabic for Arabic, all self-hosted as WOFF2 subsets. No external font CDN, no layout
  shift, and a visitor only downloads the script their language needs.
- **Colour** — two expressions of one house. Dark: obsidian `#111111`, champagne `#d6b779`,
  warm ivory `#f5f0e6`. Light: warm ivory `#f5f0e6`, antique gold `#a78345`, charcoal `#202020`.
  Collection palettes (burgundy/rose gold/pearl, emerald/gold/ivory) are defined for future
  collection-specific styling but never mixed into the core interface.
- **Theme** — `next-themes` with a pre-paint bootstrap script so there is no flash; the
  preference persists across routes and reloads and follows the system setting on first visit.
- **Identity** — the A/S monogram and ASIM wordmark are drawn from real Cormorant Garamond
  outlines (`public/brand/*.svg`, inlined in `src/components/brand/marks.tsx`) and are used
  for the favicon, nav, footer, console and Open Graph card.
- **Motion** — IntersectionObserver reveals, CSS transitions, one marquee, one scroll cue.
  Everything is disabled under `prefers-reduced-motion: reduce`.

## Accessibility

Skip link, visible focus rings, labelled form controls, `aria-expanded` mega menu and mobile
drawer with Escape handling, keyboard-navigable search (arrow keys / Enter), `aria-pressed`
wishlist and variant toggles, semantic tables in the console and 44px minimum touch targets.

## SEO

Per-page titles and descriptions, canonical URLs, dynamic `sitemap.xml`, `robots.txt`,
Open Graph and Twitter cards, `JewelryStore`, `Product`, `BreadcrumbList`, `CollectionPage`,
`Article` and `FAQPage` structured data. Retired slugs return a real 404 with `noindex`
(`src/proxy.ts`), not a soft 200.

## Performance notes

Hero ships a preloaded WebP and `fetchPriority="high"`; everything below the fold lazy-loads.
Product imagery is served as 560/840/1120 WebP derivatives. The 3D scene is a separate chunk
loaded only when the visitor presses *Open the atelier*, with a static fallback until then.

---

## Project layout

```
src/
  app/
    (site)/            storefront routes (shared header, footer, cart, search)
    admin/             console (login + authenticated group)
    api/               search, newsletter, enquiries, orders, products, admin auth
  components/
    brand/             monogram, wordmark, icons, reveal
    commerce/          product card, gallery, filters, cart drawer, search overlay
    home/              hero, collection grid, merchandising, atelier, discovery, story
    nav/               header, mega menu
    admin/             console shell, product form, notice
    atelier/           React Three Fiber scene and ring model
  data/                navigation taxonomy, editorial pages, seed catalogue
  lib/
    db/                store drivers + repository (queries, faceting, related pieces)
    auth/              signed session, login/logout actions
    admin/             server actions for console CRUD
prisma/schema.prisma   reference schema (see note below)
scripts/               db tooling and the seed generator
```

**A note on `prisma/schema.prisma`** — it documents the intended relational model
(products, variants, images, orders, articles) for teams that want a normalised database
instead of JSON documents. The running application uses the JSON document model in
`src/lib/store-types.ts`, which is what the three drivers implement; Prisma is not a runtime
dependency of this build.

## Verification performed

Checked against a running server with scripted HTTP assertions (no browser was available
in the build environment, so anything visual is confirmed by inspecting rendered markup).

**Routes and content**
- Production build (`npm run build`) compiles clean, including `/account/*` and the proxy.
- 26 public routes return 200; 18 referenced assets and 50 internal links resolve; every
  `<img>` carries `alt`.
- Every required section headline and line of approved copy is present in the rendered
  homepage, contact page and footer.

**Commerce**
- Filters resolve against real catalogue values (category, collection, material, gemstone,
  colour, occasion, badge, availability, price, search) and count correctly.
- The order endpoint re-prices every line from the store, ignores client-supplied totals,
  decrements stock, decrements the matching variant, and returns 409 when asked for more
  than is on the shelf (`Only 3 of Kiln Cuff remain`).
- Free shipping applies at the configured threshold; unknown product ids are refused.
- Checkout renders no card fields at all.

**Accounts**
- Registration creates a bcrypt-hashed customer and a signed `ajs_customer` cookie.
- Wrong password issues no session and shows a message; correct password signs in.
- Duplicate registration is refused; address add/edit/default/remove all persist and render;
  invalid addresses return a message; sign-out clears the cookie and returns the signed-out
  hub.
- Delivery fields prefill from a saved address at checkout.

**Console**
- Wrong password → 401, unauthenticated `/admin*` → 307 to login, session → dashboard,
  logout → redirect. All 13 console screens return 200 with a session.
- A real product toggle was driven through the rendered form: the piece left `/shop` and
  its PDP began returning 404.

**SEO**
- Unique titles and descriptions plus per-page canonicals; `JewelryStore`, `Product`,
  `Article` and `FAQPage` JSON-LD all validate; sitemap and robots.txt behave.
- Retired product/collection/article/page slugs return a real 404 status with `noindex` and
  the branded document, not a soft 200.

## Licence

Content, photography prompts and brand marks in this repository were produced for this
project. Product photography shipped in `public/media` is placeholder imagery generated for
the build — replace it with real studio photography before launch, and keep the alt text
accurate when you do.
