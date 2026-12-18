import Script from "next/script";
import { PRODUCTION_ANALYTICS_HOSTS } from "@/lib/analytics";

const GA_MEASUREMENT_ID = "G-0K2LHYDEZ9";
const ALLOWED_HOSTS_LITERAL = JSON.stringify([...PRODUCTION_ANALYTICS_HOSTS]);

export function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }

  return (
    <Script id="google-analytics" strategy="afterInteractive">
      {`(function(){
var allowedHosts = ${ALLOWED_HOSTS_LITERAL};
if (allowedHosts.indexOf(window.location.hostname) === -1) return;
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${GA_MEASUREMENT_ID}');
var gaScript = document.createElement('script');
gaScript.async = true;
gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}';
document.head.appendChild(gaScript);
})();`}
    </Script>
  );
}
