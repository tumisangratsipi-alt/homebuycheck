import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const clashDisplay = localFont({
  src: "../assets/fonts/ClashDisplay-Semibold.ttf",
  variable: "--font-display",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "How Much House Can I Afford? 2026 Home Buyer Calculator",
  description:
    "Calculate your maximum home price, monthly PITI payment, and 28/36 DTI ratio by salary or city. Free 2026 mortgage affordability check.",
  metadataBase: new URL("https://homebuycheck.com"),
  openGraph: {
    title: "How Much House Can I Afford? 2026 Home Buyer Calculator",
    description:
      "Calculate your maximum home price, monthly PITI payment, and 28/36 DTI ratio by salary or city. Free 2026 mortgage affordability check.",
    url: "https://homebuycheck.com",
    siteName: "homebuycheck.com",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Home Affordability Calculator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How Much House Can I Afford? 2026 Home Buyer Calculator",
    description: "Calculate your maximum home price, monthly PITI payment, and 28/36 DTI ratio by salary or city. Free 2026 mortgage affordability check.",
    images: ["/og.png"],
  },
  alternates: {
    canonical: "https://homebuycheck.com",
  },
  verification: {
    google: "XcwFVNpbar0dYrDMGH-KdwRb87FbDDLXJHgJQ5WNq58",
  },
  other: {
    "google-adsense-account": "ca-pub-1046440660422479",
    "verify-admitad": "8c8e219271",
    "mitgo-verification": "2362dc91-98be-4bd6-ae20-7cea2ba611b3",
  },
};

// Prerendered HTML otherwise ships with s-maxage=31536000. The CDN then keeps a
// copy across deploys that points at _next/static chunks that no longer exist,
// so the page never hydrates and the AdSense and GA scripts never run. One hour
// bounds how long a stale copy can live. Still clear the CDN cache after deploys.
export const revalidate = 3600;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID || 'G-PDXEK5JF9E';
  return (
    <html lang="en" className={`${clashDisplay.variable} ${plusJakartaSans.variable}`}>
      <head>
        {/* @ts-expect-error impact.com requires non-standard value= attribute */}
        <meta name="impact-site-verification" value="4f04d997-2ad4-4ce1-93af-6220878e4e4a" />
      </head>
      <body className="min-h-screen flex flex-col">
        {children}
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1046440660422479"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">{`
          window.dataLayer=window.dataLayer||[];
          function gtag(){dataLayer.push(arguments);}
          gtag('js',new Date());
          gtag('config','${ga4Id}',{page_path:window.location.pathname});
        `}</Script>
      </body>
    </html>
  );
}
