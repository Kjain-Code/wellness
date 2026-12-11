import type { Metadata } from "next";
import { isLive, sessions, site } from "./site";

/**
 * Per-page metadata with canonical URL and matching Open Graph / Twitter
 * fields. `title` is the full, unique page title (no template applied).
 */
const ogImage = { url: "/opengraph-image.png", width: 1200, height: 630, alt: "Dincharyaa — Mental fitness, practised daily. Online counselling in English and Hindi." };

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", locale: "en_IN", siteName: site.name, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}


/**
 * Organisation + practitioner structured data, built only from facts in
 * site.ts (no ratings, reviews or claims that the content doesn't make).
 */
const abs = (path: string) => `${site.url}${path}`;

export function organizationJsonLd() {
  const p = site.psychologist;
  // LinkedIn is the founder's personal profile, so it belongs to the Person, not the Organization.
  const sameAs = [site.social.instagram, site.social.medium].filter((u) => isLive(u));
  const personSameAs = [site.social.linkedin].filter((u) => isLive(u));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": abs("/#organization"),
        name: site.name,
        legalName: site.legalName,
        alternateName: `${site.name} Mind Wellness`,
        url: abs("/"),
        logo: abs("/brand/dincharyaa-logo.png"),
        image: abs("/opengraph-image.png"),
        description: site.description,
        telephone: site.contact.phone,
        email: site.contact.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "261/74A Sarai Aga Meer, Rajendranagar",
          addressLocality: site.contact.city,
          addressRegion: "Uttar Pradesh",
          addressCountry: "IN",
        },
        areaServed: { "@type": "Country", name: "India" },
        availableLanguage: ["English", "Hindi"],
        founder: { "@id": abs("/about#founder") },
        ...(sameAs.length ? { sameAs } : {}),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Online sessions",
          itemListElement: sessions.map((s) => ({
            "@type": "Offer",
            name: s.name,
            description: s.description,
            price: s.fee,
            priceCurrency: "INR",
            url: abs(`/book?session=${s.id}`),
          })),
        },
      },
      {
        "@type": "Person",
        "@id": abs("/about#founder"),
        name: p.name,
        jobTitle: p.title,
        description: p.shortBio,
        image: abs(p.photo),
        worksFor: { "@id": abs("/#organization") },
        knowsLanguage: ["English", "Hindi"],
        ...(personSameAs.length ? { sameAs: personSameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": abs("/#website"),
        url: abs("/"),
        name: site.name,
        inLanguage: "en-IN",
        publisher: { "@id": abs("/#organization") },
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
