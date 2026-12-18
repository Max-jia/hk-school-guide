import type { Metadata } from "next";
import "../globals.css";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { GoogleAdSense } from "@/components/GoogleAdSense";
import { SITE_URL } from "@/lib/seo";

/**
 * Independent English route group layout (`/en/*`).
 * Keeps `<html lang="en">` strictly isolated from TC/SC route groups so
 * existing Chinese canonical / hreflang annotations remain unaffected.
 */
export const metadata: Metadata = {
  other: { "google-adsense-account": "ca-pub-7649257223930816" },
  metadataBase: new URL(SITE_URL),
  title: {
    default: "HK School Guide: Hong Kong School Admissions, EMI & Fee Datasets | hkschool.guide",
    template: "%s | HK School Guide (hkschool.guide)",
  },
  description:
    "Independent Hong Kong school research based on official EDB, CHSC and LegCo records: 439 secondary EMI & DSE records, 708 kindergarten vacancies, 93 DSS/private primary fees, and all 36 POA school nets.",
  alternates: { canonical: "/en" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "HK School Guide (hkschool.guide)",
    title: "HK School Guide: Hong Kong School Admissions, EMI & Fee Datasets",
    description:
      "Independent Hong Kong education open data and district guides verified against official EDB, CHSC and school annual reports — with zero fabricated Band labels.",
    images: [{ url: "/og-home.png", width: 1200, height: 630 }],
    locale: "en_HK",
  },
  twitter: {
    card: "summary_large_image",
    title: "HK School Guide: Hong Kong School Admissions, EMI & Fee Datasets",
    description:
      "Verified Hong Kong secondary EMI, kindergarten vacancy, primary tuition fee and P1 school net datasets.",
    images: ["/og-home.png"],
  },
};

export default function EnRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <GoogleAnalytics />
        <GoogleAdSense />
        {children}
      </body>
    </html>
  );
}
