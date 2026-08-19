import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;
  return {
    title: "ACCOUNTING_ALL_PERIODS_V2 — Dated LIVE Headers",
    description: "VLADBOT accounting view with sticky totals and three-line LIVE headers including the 15aug2026 date.",
    openGraph: {
      title: "ACCOUNTING_ALL_PERIODS_V2 — Dated LIVE Headers",
      description: "LIVE PRICE, COG, BSR, and STOCK now show 15aug2026 on a third header line.",
      type: "website",
      images: [{ url: `${origin}/og.png`, width: 1716, height: 916, alt: "VLADBOT all-period accounting sheet" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "ACCOUNTING_ALL_PERIODS_V2 — Dated LIVE Headers",
      description: "LIVE PRICE, COG, BSR, and STOCK now show 15aug2026 on a third header line.",
      images: [`${origin}/og.png`],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
