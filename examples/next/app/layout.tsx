import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { themeInitScript } from "@freshcery/core";
import { CartDrawer } from "@freshcery/react";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { AccountProvider } from "./components/AccountProvider";
import { StoreCartProvider } from "./components/StoreCartProvider";
import "@freshcery/tokens/tokens.css";
import "@freshcery/core/styles.css";
import "./globals.css";
import "./site-pages.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Freshcery — Groceries that remember the soil",
    template: "%s · Freshcery",
  },
  description:
    "Organic produce, pasture-raised eggs and slow bread from 38 local growers. Harvested within 24 hours and delivered to your door.",
  keywords: ["organic groceries", "farm direct", "local produce", "freshcery"],
  openGraph: {
    type: "website",
    title: "Freshcery — Groceries that remember the soil",
    description:
      "Organic produce, pasture-raised eggs and slow bread from 38 local growers. Harvested within 24 hours and delivered to your door.",
    images: [{ url: "/editorial/hero-produce.jpg", width: 1600, height: 1067 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Freshcery — Groceries that remember the soil",
    description: "Farm-direct organic groceries, delivered within 24 hours of harvest.",
    images: ["/editorial/hero-produce.jpg"],
  },
  icons: {
    icon: "/brand/logo-mark.svg",
    apple: "/brand/logo-mark.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf8f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1710" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <AccountProvider>
          <StoreCartProvider>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter />
            <CartDrawer checkoutUrl="/checkout" shopUrl="/shop" />
          </StoreCartProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
