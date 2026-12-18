import Script from "next/script";
import { PRODUCTION_ANALYTICS_HOSTS } from "@/lib/analytics";

const ADSENSE_CLIENT_ID = "ca-pub-7649257223930816";
const ALLOWED_HOSTS_LITERAL = JSON.stringify([...PRODUCTION_ANALYTICS_HOSTS]);

/**
 * 仅在生产环境且命中正式域名时动态加载 Google AdSense，避免本地/预览环境触发无效请求。
 * 可通过环境变量 NEXT_PUBLIC_ADSENSE_DISABLED=1 一键关闭全局广告脚本。
 */
export function GoogleAdSense() {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_ADSENSE_DISABLED === "1"
  ) {
    return null;
  }

  return (
    <Script id="google-adsense" strategy="afterInteractive">
      {`(function(){
var allowedHosts = ${ALLOWED_HOSTS_LITERAL};
if (allowedHosts.indexOf(window.location.hostname) === -1) return;
if (document.querySelector('script[data-hksg-adsense="1"]')) return;
var adScript = document.createElement('script');
adScript.async = true;
adScript.crossOrigin = 'anonymous';
adScript.setAttribute('data-hksg-adsense', '1');
adScript.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}';
document.head.appendChild(adScript);
})();`}
    </Script>
  );
}
