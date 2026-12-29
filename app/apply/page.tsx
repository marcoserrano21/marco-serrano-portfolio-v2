import type { Metadata } from "next";
import { ogImageFor, siteName, siteUrl } from "@/lib/site";
import { ApplyFlow } from "./ApplyFlow";
import "./apply.css";

const url = `${siteUrl}/apply/`;
const pageOg = ogImageFor("apply", "Apply to work with Serrano Signal, Orlando, Florida");

export const metadata: Metadata = {
  title: { absolute: "Apply to work with Serrano Signal" },
  description:
    "Yo, I'm Marco. Websites, marketing + AI tools for people ready to grow. For freelancers, makers, small shops and brands, startups, and creators. Tell Marco what is stuck. 12 questions, about 4 minutes.",
  alternates: { canonical: url },
  icons: {
    icon: [{ url: "/apply/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/apply/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apply/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Apply to work with Serrano Signal",
    description:
      "Tell Marco Serrano where customers hesitate and what better would look like. 12 questions, about 4 minutes.",
    url,
    siteName,
    type: "website",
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
    images: [{ url: pageOg.url, alt: pageOg.alt }],
    title: "Apply to work with Serrano Signal",
    description:
      "Tell Marco Serrano where customers hesitate and what better would look like. 12 questions, about 4 minutes.",
  },
};

export default function ApplyPage() {
  return <ApplyFlow />;
}
