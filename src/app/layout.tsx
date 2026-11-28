import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Newsreader } from "next/font/google";
import "./globals.css";
import {
  siteUrl,
  seoConfig,
  getOrganizationSchema,
  getWebSiteSchema,
  getProfessionalServiceSchema,
} from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { ModalProvider } from "@/components/modal/ModalProvider";
import { AuroraBackground } from "@/components/living/AuroraBackground";
import { CustomCursor } from "@/components/cursor/CustomCursor";
import { IdleDirector } from "@/components/living/IdleDirector";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LeadModal } from "@/components/modal/LeadModal";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ui",
  axes: ["opsz"],
});

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
  style: ["normal", "italic"],
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: seoConfig.defaultTitle,
    template: seoConfig.titleTemplate,
  },
  description: seoConfig.defaultDescription,
  applicationName: seoConfig.siteName,
  authors: [{ name: "ProfGy Team", url: siteUrl }],
  creator: "ProfGy",
  publisher: "ProfGy",
  keywords: [
    "personal branding for professionals",
    "personal branding for lawyers",
    "personal branding for doctors",
    "personal branding for engineers",
    "executive authority",
    "organic growth personal brand",
    "thought leadership strategy",
    "content architecture for consultants",
  ],
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: seoConfig.locale,
    url: siteUrl,
    siteName: seoConfig.siteName,
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ProfGy – Personal Branding for Professionals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    creator: seoConfig.twitterHandle,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  category: "Business",
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${newsreader.variable}`}
    >
      <head>
        {/* Tiny inline script to add .js to documentElement before paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        {/* Structured Data: Organization, WebSite, ProfessionalService */}
        <JsonLd data={getOrganizationSchema()} />
        <JsonLd data={getWebSiteSchema()} />
        <JsonLd data={getProfessionalServiceSchema()} />
      </head>
      <body className="antialiased min-h-screen relative text-ink bg-canvas selection:bg-primary selection:text-white">
        {/* Accessible skip link as the very first focusable element */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-5 focus:py-2.5 focus:bg-primary focus:text-white focus:rounded-btn focus:font-semibold focus:shadow-glow focus:outline-none"
        >
          Skip to content
        </a>

        <SmoothScrollProvider>
          <ModalProvider>
            {/* Living ambient background canvas */}
            <AuroraBackground />

            {/* Living agents & interactions */}
            <CustomCursor />
            <IdleDirector />

            {/* Global navigation */}
            <Header />

            {/* Main content target */}
            <div id="main-content" tabIndex={-1} className="focus:outline-none relative z-10">
              {children}
            </div>

            {/* Global footer */}
            <div className="relative z-10">
              <Footer />
            </div>

            {/* Global Lead Capture Modal */}
            <LeadModal />
          </ModalProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
