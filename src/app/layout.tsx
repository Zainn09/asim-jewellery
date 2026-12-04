import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics, GoogleTagManager } from "@/components/analytics/google-tags";
import { Providers } from "@/components/providers";
import { siteUrl } from "@/lib/site";
import { resolveLocale } from "@/lib/i18n/locale";
import { LOCALE_META } from "@/lib/i18n/config";
import "./globals.css";

const SITE_URL = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Asim Jewellery Studio — Handcrafted Silver Jewellery",
    template: "%s · Asim Jewellery Studio",
  },
  description:
    "A Muscat jewellery studio working in silver, gold vermeil and hand-set stones. Pieces created to celebrate individuality, meaningful moments and timeless beauty. Delivering across Oman.",
  applicationName: "Asim Jewellery Studio",
  keywords: [
    "silver jewellery Oman",
    "handmade jewellery Muscat",
    "bridal jewellery Oman",
    "gemstone jewellery",
    "personalised jewellery",
    "مجوهرات عمان",
  ],
  authors: [{ name: "Asim Jewellery Studio" }],
  openGraph: {
    type: "website",
    locale: "en_OM",
    alternateLocale: ["ar_OM"],
    url: SITE_URL,
    siteName: "Asim Jewellery Studio",
    title: "Asim Jewellery Studio — An expression of elegance",
    description:
      "Handcrafted silver jewellery from a Muscat studio. Discover pieces created to celebrate individuality and timeless beauty.",
    images: [{ url: "/brand/og-default.jpg", width: 1200, height: 630, alt: "Asim Jewellery Studio monogram" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Asim Jewellery Studio",
    description: "Handcrafted silver jewellery from a Muscat studio.",
    images: ["/brand/og-default.jpg"],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  verification: {
    /*
      The token is committed rather than read only from the environment.

      It is a public value that has to be present in the HTML for Search
      Console to verify the domain, and leaving it to an env var meant a
      deployment that had not been configured served no tag at all —
      verification failed silently, with nothing in the page to show why.

      GOOGLE_SITE_VERIFICATION still takes precedence, so a future change of
      property can be rolled out from the dashboard without a code change.
    */
    google:
      process.env.GOOGLE_SITE_VERIFICATION?.trim() || "sFCobwdgJ47jkotq4vkO_mTo13ORcuoajMbTo7Y_O_A",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
    { media: "(prefers-color-scheme: light)", color: "#f5f0e6" },
  ],
  colorScheme: "dark light",
};

const themeBootstrap = `
(function(){
  try {
    var stored = localStorage.getItem('ajs.theme');
    var system = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    var theme = stored === 'light' || stored === 'dark' ? stored : stored === 'system' ? system : system;
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  } catch (e) {}
})();
`;

// Google tags.
//
// These used to read from the environment alone, which meant that a deploy
// without the variable set silently shipped no container at all and analytics
// simply never arrived — the same failure mode the Search Console token had.
// The live container ID is therefore the committed default and the environment
// variable stays as an override for previews. GA stays opt-in: it must only be
// loaded if the GTM container does not already carry it, otherwise every
// pageview is counted twice.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-W3ZHK8ZM";
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Resolved per request so the document ships with the right language and
  // writing direction already set — Arabic never renders left-to-right first
  // and then flips, which would be both ugly and disorienting for screen
  // readers that announce the page orientation.
  const locale = await resolveLocale();
  const meta = LOCALE_META[locale];

  return (
    <html lang={meta.htmlLang} dir={meta.dir} suppressHydrationWarning className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link
          rel="preload"
          href="/fonts/cormorant-garamond-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/manrope-latin-wght-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-[var(--bg)]"
        >
          {locale === "ar" ? "تجاوز إلى المحتوى" : "Skip to content"}
        </a>
        <Providers locale={locale}>{children}</Providers>
        <Analytics />
        <SpeedInsights />
        {GTM_ID ? <GoogleTagManager gtmId={GTM_ID} /> : null}
        {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
      </body>
    </html>
  );
}
