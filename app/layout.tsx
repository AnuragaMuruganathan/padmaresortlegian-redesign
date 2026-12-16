import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SITE } from "@/lib/content";
import { INTRO_SCRIPT } from "@/lib/intro";
import "./globals.css";

const hepta = localFont({ src: "./fonts/hepta-slab.woff2", weight: "1 900", variable: "--font-display", display: "swap", adjustFontFallback: "Times New Roman" });
const work = localFont({ src: "./fonts/work-sans.woff2", weight: "100 900", variable: "--font-text", display: "swap" });

const description = "A five-star beachfront resort in Legian, Bali, with five swimming pools, 9.6 hectares of tropical gardens, restaurants, a spa and a kids club.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Padma Resort Legian | Five-Star Beachfront Resort in Bali",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Padma Resort Legian", description, type: "website", images: ["/img/pool-main-1600.webp"] },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

const ld = {
  "@context": "https://schema.org", "@type": "Resort", name: SITE.name, url: SITE.url, telephone: SITE.phone, email: SITE.email,
  starRating: { "@type": "Rating", ratingValue: "5" },
  address: { "@type": "PostalAddress", streetAddress: "Jl. Padma No. 1", addressLocality: "Legian", addressRegion: "Bali", postalCode: "80361", addressCountry: "ID" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hepta.variable} ${work.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </body>
    </html>
  );
}
