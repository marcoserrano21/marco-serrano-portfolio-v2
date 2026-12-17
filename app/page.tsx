import type { Metadata } from "next";
import { PortfolioShell } from "@/components/PortfolioShell";
import { projects } from "@/content/projects";
import {
  calendlyUrl,
  contactEmail,
  offers,
  ogImage,
  projectTitles,
  selectedProjectSlugs,
  siteDescription,
  siteTitle,
  siteUrl,
  studioName,
} from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: siteTitle },
  description: siteDescription,
  alternates: { canonical: `${siteUrl}/` },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: `${siteUrl}/`,
    siteName: studioName,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: ogImage.url,
        width: ogImage.width,
        height: ogImage.height,
        type: ogImage.type,
        alt: ogImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: ogImage.url, alt: ogImage.alt }],
  },
};

const personId = `${siteUrl}/#marco-serrano`;
const organizationId = `${siteUrl}/#serrano-signal`;
const websiteId = `${siteUrl}/#website`;

const selectedProjects = selectedProjectSlugs.map((slug) => {
  const project = projects.find((entry) => entry.slug === slug);
  return { slug, title: project?.title ?? projectTitles[slug] ?? slug };
});

const serviceNodes = offers.map((offer) => ({
  "@type": "Service",
  "@id": `${siteUrl}/#service-${offer.id}`,
  name: `${studioName} ${offer.name}`,
  serviceType: offer.name,
  description: `${offer.description} Typical timeline: ${offer.timeline}.`,
  provider: { "@id": organizationId },
  areaServed: [
    { "@type": "City", name: "Orlando" },
    { "@type": "Country", name: "United States" },
  ],
  offers: [
    {
      "@type": "Offer",
      name: `${offer.name}, regular price`,
      price: offer.price,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/`,
      description: `${offer.name} at ${offer.priceLabel}. Typical timeline: ${offer.timeline}.`,
    },
    ...(offer.foundingPrice
      ? [
          {
            "@type": "Offer",
            name: `${offer.name}, founding rate`,
            price: offer.foundingPrice,
            priceCurrency: "USD",
            availability: "https://schema.org/LimitedAvailability",
            url: `${siteUrl}/`,
            description: `${offer.foundingNote} Founding price ${offer.foundingPriceLabel}, regular price ${offer.priceLabel}.`,
          },
        ]
      : []),
  ],
}));

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: "Marco Serrano",
      url: `${siteUrl}/`,
      email: contactEmail,
      jobTitle: "Product and UI/UX designer and digital marketer, founder of Serrano Signal",
      knowsAbout: [
        "Product design",
        "UI/UX design",
        "Digital marketing",
        "Google Analytics 4",
        "Mixpanel",
        "A/B testing",
        "Local SEO",
        "Campaign development",
        "Social media strategy",
        "Conversion measurement",
      ],
      description: siteDescription,
      image: `${siteUrl}${ogImage.url}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Orlando",
        addressRegion: "FL",
        addressCountry: "US",
      },
      worksFor: { "@id": organizationId },
      // Marco is a current B.S. Digital Marketing student, expected 2027.
      // No school affiliation is claimed in schema.
      sameAs: [
        "https://www.linkedin.com/in/marco-serrano25/",
        "https://github.com/marcoserrano21",
        "https://www.figma.com/@marcoserrano2",
        "https://x.com/marco_x0001",
        "https://www.instagram.com/maaaaarrcoooo/",
      ],
    },
    {
      "@type": "Organization",
      "@id": organizationId,
      name: studioName,
      url: `${siteUrl}/`,
      email: contactEmail,
      description: siteDescription,
      image: `${siteUrl}${ogImage.url}`,
      founder: { "@id": personId },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Orlando",
        addressRegion: "FL",
        addressCountry: "US",
      },
      areaServed: [
        { "@type": "City", name: "Orlando" },
        { "@type": "Country", name: "United States" },
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: contactEmail,
        url: calendlyUrl,
        availableLanguage: "English",
      },
      makesOffer: serviceNodes.map((service) => ({ "@id": service["@id"] })),
    },
    ...serviceNodes,
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: studioName,
      alternateName: "Marco Serrano portfolio",
      url: `${siteUrl}/`,
      description: siteDescription,
      publisher: { "@id": organizationId },
      inLanguage: "en-US",
    },
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/#webpage`,
      url: `${siteUrl}/`,
      name: siteTitle,
      description: siteDescription,
      isPartOf: { "@id": websiteId },
      about: { "@id": organizationId },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${siteUrl}${ogImage.url}`,
        width: ogImage.width,
        height: ogImage.height,
      },
      inLanguage: "en-US",
    },
    {
      "@type": "ItemList",
      "@id": `${siteUrl}/#selected-projects`,
      name: "Selected projects by Marco Serrano",
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      numberOfItems: selectedProjects.length,
      itemListElement: selectedProjects.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        url: `${siteUrl}/work/${project.slug}/`,
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PortfolioShell />
    </>
  );
}
