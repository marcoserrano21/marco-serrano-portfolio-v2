import type { Metadata } from "next";
import Link from "next/link";
import { ResumeView } from "@/components/ResumeView";
import { ogImageFor, siteName, siteUrl, studioName } from "@/lib/site";

const shortTitle = "Resume";
const title = `${shortTitle} | Marco Serrano`;
const description =
  "Resume of Marco Serrano in Orlando, Florida. Target roles: UI/UX, product, and digital marketing strategist. Founder of Serrano Signal. B.S. Digital Marketing expected 2027.";
const url = `${siteUrl}/resume/`;

const pageOg = ogImageFor("resume", "Resume of Marco Serrano, UI/UX, product, and digital marketing strategist");

export const metadata: Metadata = {
  title: shortTitle,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName,
    type: "profile",
    locale: "en_US",
    images: [
      {
        url: pageOg.url,
        width: pageOg.width,
        height: pageOg.height,
        type: pageOg.type,
        alt: pageOg.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [{ url: pageOg.url, alt: pageOg.alt }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: studioName, item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Resume", item: url },
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      mainEntity: { "@id": `${siteUrl}/#marco-serrano` },
      inLanguage: "en-US",
    },
  ],
};

export default function ResumePage() {
  return (
    <main className="mesh min-h-screen px-5 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto max-w-[760px]">
        <Link href="/" className="print-hide mb-8 inline-flex min-h-11 items-center font-semibold">
          ‹ Back
        </Link>
        <ResumeView />
      </div>
    </main>
  );
}
