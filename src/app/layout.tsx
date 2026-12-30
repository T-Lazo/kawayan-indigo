import type { Metadata } from "next";
import { Archivo, Archivo_Narrow, Big_Shoulders } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { provider } from "@/lib/checkout/config";
import { site } from "@/lib/site";
import "./globals.css";

const display = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  axes: ["opsz"],
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "sans-serif"],
});

const sans = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
});

const label = Archivo_Narrow({
  variable: "--font-archivo-narrow",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Kawayan Indigo · Raw selvedge denim, made to order",
    template: "%s · Kawayan Indigo",
  },
  description:
    "Raw selvedge denim made to order in Ireland. Every pair is named after something from the Philippines.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${label.variable} antialiased`}>
      <body className="flex min-h-svh flex-col wrap-break-word">
        <a
          href="#main"
          className="sr-only z-50 bg-bone px-4 py-3 font-semibold text-night focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <CartProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <CartDrawer checkoutOpen={provider !== null} />
        </CartProvider>
      </body>
    </html>
  );
}
