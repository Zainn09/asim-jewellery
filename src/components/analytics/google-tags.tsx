import Script from "next/script";

/**
 * Google Tag Manager and GA4, rendered on the server.
 *
 * Two details matter here and both are easy to get wrong:
 *
 * 1. These are server components. The @next/third-parties equivalents are
 *    client components, so the container was only ever preloaded and never
 *    executed.
 * 2. Tag Manager's canonical snippet injects its own <script> from inside an
 *    inline script. Inside the React tree that inline script lands in a
 *    different position than the injected node expects (and React hoists it),
 *    so the container silently never loads. Using next/script's
 *    afterInteractive strategy lets the framework own the injection instead,
 *    which survives hydration and route changes.
 */

export function GoogleTagManager({ gtmId }: { gtmId: string }) {
  return (
    <>
      <Script id="gtm-init" strategy="afterInteractive">
        {`(function(w,l){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});})(window,'dataLayer');`}
      </Script>
      <Script
        id="gtm-js"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`}
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}

export function GoogleAnalytics({ gaId }: { gaId: string }) {
  return (
    <>
      <Script
        id="ga-init"
        strategy="afterInteractive"
      >{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}</Script>
      <Script
        id="ga-js"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
    </>
  );
}
