import Script from "next/script";
import MetaPageViews from "./MetaPageViews";

// The pixel ID is public. As with Tag Manager, only the live site's shop pages load it.
const PIXEL_ID = process.env.VERCEL_ENV === "production" ? "1513459830726802" : "";

// Meta's own snippet, with additions. disablePushState: the wall adds history entries that are not page views, so
// MetaPageViews reports the real ones. allowDuplicatePageViews: without it Meta drops every page view after
// the first. Last, events sent before the snippet ran are replayed.
export default function MetaPixel() {
  if (!PIXEL_ID) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq.disablePushState=true;fbq.allowDuplicatePageViews=true;fbq('init','${PIXEL_ID}');fbq('track','PageView');(window.fbqPending||[]).forEach(function(a){fbq.apply(null,a)});window.fbqPending=[];`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
      <MetaPageViews />
    </>
  );
}
