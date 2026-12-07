import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Asterion Intelligence", template: "%s | Asterion Intelligence" },
  description: "Asterion Intelligence builds models that state what they expect, say how sure they are, and are scored in public.",
  applicationName: "Asterion Intelligence",
  openGraph: { title: "Asterion Intelligence", description: "Intelligence that keeps score.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f5f6f2", colorScheme: "light" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
