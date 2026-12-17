import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyView } from "@/components/CaseStudyView";
import { ReadingProgress } from "@/components/ReadingProgress";
import { getProject, projects } from "@/content/projects";
import { ogImage, siteUrl, studioName } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

// Social platforms do not render SVG share images. Use the project visual
// only when it is a raster file, otherwise fall back to the site OG PNG.
function shareImage(project: { title: string; visual?: string }) {
  if (project.visual && /\.(png|jpe?g|webp)$/i.test(project.visual)) {
    return {
      url: project.visual,
      width: 1200,
      height: 675,
      alt: `${project.title} preview`,
    };
  }
  return {
    url: ogImage.url,
    width: ogImage.width,
    height: ogImage.height,
    type: ogImage.type,
    alt: ogImage.alt,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return { robots: { index: false, follow: false } };
  const title = `${project.title} case study | Marco Serrano`;
  const url = `${siteUrl}/work/${project.slug}/`;
  const image = shareImage(project);
  return {
    title: { absolute: title },
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: project.summary,
      url,
      siteName: studioName,
      type: "article",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.summary,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const url = `${siteUrl}/work/${project.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: studioName, item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: `${project.title} case study`, item: url },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${project.title} case study | Marco Serrano`,
        description: project.summary,
        isPartOf: { "@id": `${siteUrl}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        inLanguage: "en-US",
      },
    ],
  };

  return (
    <main className="case-route mesh min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ReadingProgress slug={project.slug} />
      <nav className="glass sticky top-0 z-30">
        <div className="mx-auto flex min-h-[72px] max-w-[1160px] items-center justify-between px-5">
          <Link href="/" className="min-h-11 py-3 font-semibold">
            ‹ Back to portfolio
          </Link>
          <span className="text-sm text-[var(--muted)]">Case study</span>
        </div>
      </nav>
      <article className="mx-auto max-w-[1120px] px-5 pt-14">
        <CaseStudyView project={project} heading="h1" />
        <Link href="/" className="mt-8 inline-flex min-h-11 items-center font-semibold">
          Back to portfolio
        </Link>
      </article>
    </main>
  );
}
