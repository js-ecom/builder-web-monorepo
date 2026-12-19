// apps/builder-web/src/app/layout.tsx
import React from "react";
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pi AI Storefront Builder | Multi-Tenant Commerce Studio",
  description:
    "Generate Pi Network storefronts with AI, manage AST blocks, and accept Pi SDK v2 payments & Pi Ad coupons.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <Script
          src="https://sdk.minepi.com/pi-sdk.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="bg-slate-950 text-slate-50 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}

