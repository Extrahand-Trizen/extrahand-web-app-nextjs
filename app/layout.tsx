import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/context";
import ErrorBoundary from "@/components/ErrorBoundary";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Suspense } from "react";
import { ScrollToTop } from "@/components/ScrollToTop";
import { DeferredClientWidgets } from "@/components/DeferredClientWidgets";

// Avoid next/font here: relative assetPrefix (`./`) required for MinIO subfolder hosting
// is incompatible with next/font's assetPrefix validation.

export const metadata: Metadata = {
   title: "ExtraHand – Book Home Services & Daily Essentials Online",
   description:
      "Book home cleaning, plumbing, electrical, AC repair and other services online with ExtraHand. Get transparent fixed prices, hourly help and daily essentials.",
   keywords: "task marketplace, hire helper, get help, services, freelance, home services, India",
   authors: [{ name: "ExtraHand" }],
   metadataBase: new URL((process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL!)),
   icons: {
      icon: [
         { url: "/icon.svg?v=3", type: "image/svg+xml" },
         { url: "/logo.webp", type: "image/webp" },
      ],
      shortcut: "/icon.svg?v=3",
      apple: "/logo.webp?v=3",
      other: [
         { url: '/favicon.ico', type: 'image/x-icon' }
      ],
   },
   openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/",
      siteName: "ExtraHand",
      title: "ExtraHand – Book Home Services & Daily Essentials Online",
      description: "Book home cleaning, plumbing, electrical, AC repair and other services online with ExtraHand. Get transparent fixed prices, hourly help and daily essentials.",
      images: [
         {
            url: "/opengraph-image",
            width: 1200,
            height: 630,
            alt: "ExtraHand – Book home services and daily essentials online",
            type: "image/png",
         },
      ],
   },
   twitter: {
      card: "summary_large_image",
      title: "ExtraHand – Book Home Services & Daily Essentials Online",
      description:
         "Book home cleaning, plumbing, electrical, AC repair and other services online with ExtraHand. Get transparent fixed prices, hourly help and daily essentials.",
      images: ["/opengraph-image"],
      creator: "@ExtraHand",
      site: "@ExtraHand",
   },
};

export default function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return (
      <html lang="en" suppressHydrationWarning style={{ scrollBehavior: 'auto' }}>
         <head>
            <link
               rel="preload"
               href="/fonts/inter-latin-variable.woff2"
               as="font"
               type="font/woff2"
               crossOrigin="anonymous"
            />
            <link
               rel="preload"
               as="image"
               href="/assets/images/hero-bg1.webp"
               media="(min-width: 768px)"
               fetchPriority="high"
            />
            <link rel="shortcut icon" href="/favicon.ico" />
            <link rel="icon" href="/icon.svg?v=3" type="image/svg+xml" />
            <link rel="icon" href="/logo.webp" type="image/webp" />
         </head>
         <body
            className="font-sans antialiased"
            suppressHydrationWarning
            style={{ margin: 0, padding: 0, overflowX: 'hidden', ['--font-inter' as string]: "'Inter', sans-serif" }}
         >
            {process.env.NEXT_PUBLIC_GA_ID && <>
            <Script
               src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
               strategy="lazyOnload"
            />
            <Script id="google-analytics" strategy="afterInteractive">
               {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', ${JSON.stringify(process.env.NEXT_PUBLIC_GA_ID)}, {
                     page_path: window.location.pathname,
                  });
               `}
            </Script>
            </>}
            <ErrorBoundary>
               <QueryProvider>
                  <AuthProvider>
                     <Suspense fallback={null}>
                        <ScrollToTop />
                     </Suspense>
                     <DeferredClientWidgets />
                     <div id="main-content" tabIndex={-1}>
                        {children}
                     </div>
                  </AuthProvider>
               </QueryProvider>
            </ErrorBoundary>
         </body>
      </html>
   );
}
