import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "YouTube InsightX — Real-Time Trending Analytics & Virality Intelligence",
  description:
    "Live YouTube trending intelligence across 33 global markets powered by YouTube Data API v3, 200-tree Random Forest virality predictions, and Gemini AI strategy.",
  openGraph: {
    title: "YouTube InsightX — Trending Analytics & AI Strategy",
    description:
      "Real-time YouTube trending analytics, velocity tracking, Random Forest virality prediction, and Gemini AI creator insights across 33 markets.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YouTube InsightX — Trending Analytics & AI Strategy",
    description:
      "Real-time YouTube trending intelligence powered by Gemini AI & Random Forest virality scoring.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#060911] text-slate-100 bg-mesh selection:bg-rose-500/30 selection:text-rose-200">
        {children}
      </body>
    </html>
  );
}
