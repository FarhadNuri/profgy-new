import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { servicesContent } from "@/content/services";
import { faqContent } from "@/content/faq";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://profgy.com";

export const seoConfig = {
  siteName: "ProfGy",
  siteUrl,
  defaultTitle: "ProfGy | Personal Branding for Professionals",
  titleTemplate: "%s | ProfGy",
  // Exactly 156 chars, benefit-led, includes "personal branding for professionals"
  defaultDescription:
    "Turn your expertise into authority with organic personal branding for professionals. Build a recognized profile that attracts clients and speaking invites.",
  defaultOgImage: `${siteUrl}/opengraph-image`,
  twitterHandle: "@profgy",
  locale: "en",
};

/**
 * Sanitizes JSON-LD output against XSS injections
 */
export function safeJsonLd(schema: unknown): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

/**
 * JSON-LD Schemas (Zero fake reviews or ratings; purely visible, structured data)
 */
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: seoConfig.siteName,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/icon.svg`,
      width: 512,
      height: 512,
    },
    description: seoConfig.defaultDescription,
    sameAs: siteConfig.socialLinks
      .map((s) => s.href)
      .filter((href) => href.startsWith("http")),
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: seoConfig.siteName,
    url: siteUrl,
    description: seoConfig.defaultDescription,
    inLanguage: seoConfig.locale,
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function getProfessionalServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#service`,
    name: seoConfig.siteName,
    url: siteUrl,
    image: `${siteUrl}/opengraph-image`,
    serviceType: "Personal Branding for Professionals",
    description: seoConfig.defaultDescription,
    areaServed: "Worldwide",
    priceRange: "$$$",
    knowsAbout: [
      "Personal Branding",
      "Executive Positioning",
      "Authority Content Strategy",
      "Organic Growth",
      "Ghostwriting",
    ],
  };
}

export function getServicesSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "ProfGy Personal Branding Services",
    description: servicesContent.headline,
    itemListElement: servicesContent.services.map((service, index) => ({
      "@type": "Service",
      position: index + 1,
      name: service.title,
      description: service.description,
      provider: {
        "@id": `${siteUrl}/#organization`,
      },
    })),
  };
}

export function getFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqContent.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

/**
 * Metadata Builder helper
 */
export function buildPageMetadata({
  title,
  description,
  path = "",
  ogType = "website",
}: {
  title: string;
  description: string;
  path?: string;
  ogType?: "website" | "article";
}): Metadata {
  const pageUrl = `${siteUrl}${path}`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${title} | ${seoConfig.siteName}`,
      description,
      url: pageUrl,
      siteName: seoConfig.siteName,
      locale: seoConfig.locale,
      type: ogType,
      images: [
        {
          url: `${siteUrl}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `${title} – ProfGy`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${seoConfig.siteName}`,
      description,
      creator: seoConfig.twitterHandle,
      images: [`${siteUrl}/opengraph-image`],
    },
  };
}
