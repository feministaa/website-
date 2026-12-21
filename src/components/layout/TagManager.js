import Script from "next/script";

// The container ID is public. GA4 itself is configured inside the container (gtm/ holds its import file).
// Only the live site loads it, so previews and local work never reach the reports.
const GTM_ID = process.env.VERCEL_ENV === "production" ? "GTM-WD4J4KH4" : "";

// Loaded by the shop's layout only, so the admin is never measured.
export default function TagManager() {
  if (!GTM_ID) return null;
  return (
    <>
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
    </>
  );
}
