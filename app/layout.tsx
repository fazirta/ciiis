import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { PageViews } from "@/components/site/page-views";
import { VisitStats } from "@/components/site/visit-stats";
import { Toaster } from "@/components/ui/toaster";
import { fontClasses } from "@/lib/fonts";
import { BACKDROP_SCRIPT } from "@/lib/backdrop-script";
import { AUTHOR, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Ciiis - Photobooth Online Gratis", template: "%s | Ciiis" },
  description:
    "Photobooth online gratis di browser HP, tanpa aplikasi dan tanpa daftar. Banyak pilihan tema, frame, filter, dan stiker.",
  authors: [AUTHOR],
  openGraph: { siteName: "Ciiis", locale: "id_ID", type: "website" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#db1514",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-backdrop="red" className={fontClasses} suppressHydrationWarning>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: BACKDROP_SCRIPT }} />
        {children}
        <Toaster />
        {process.env.VERCEL ? <VisitStats /> : null}
        {process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ? (
          <Suspense>
            <PageViews />
          </Suspense>
        ) : null}
      </body>
    </html>
  );
}
