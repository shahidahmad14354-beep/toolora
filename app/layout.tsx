import type { Metadata } from "next";
import React from "react";
import "./globals.css";

const SITE_URL = "https://toolora.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Toolora — Free Online Calculators, PDF, Office & Image Studios",
    template: "%s | Toolora",
  },
  description:
    "All-in-one browser tools by Shahid Ahmad: salary & hourly calculators, loan & EMI calculators, PDF tools, office utilities, and image compressor, resizer, and converter.",
  keywords: [
    "Toolora",
    "online calculators",
    "salary hourly calculator",
    "loan EMI calculator",
    "image compressor",
    "image format converter",
    "PDF tools",
    "office tools",
    "Shahid Ahmad",
  ],
  authors: [{ name: "Shahid Ahmad" }],
  creator: "Shahid Ahmad",
  publisher: "Toolora",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Toolora",
    title: "Toolora — Smart Calculators, PDF, Office & Image Studios",
    description:
      "Fast browser-based calculators, PDF tools, office helpers, and image editing tools in one unified studio.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Toolora — Calculators, PDF, Office & Image Studios",
    description:
      "Fast browser-based calculators, PDF tools, office helpers, and image editing tools.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6136982068103478"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className="min-h-[100dvh] bg-slate-100 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}