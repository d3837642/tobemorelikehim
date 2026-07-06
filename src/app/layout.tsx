import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SITE } from "@/lib/constants";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/literata/latin-400.css";
import "@fontsource/literata/latin-600.css";
import "@fontsource/literata/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE.name,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE.name,
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:8788"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdf8f2" },
    { media: "(prefers-color-scheme: dark)", color: "#17151f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="heavenly-shell min-h-full flex flex-col font-sans antialiased">
        <ThemeProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
            {children}
          </main>
          <PageViewTracker />
          <ServiceWorkerRegistration />
        </ThemeProvider>
      </body>
    </html>
  );
}
