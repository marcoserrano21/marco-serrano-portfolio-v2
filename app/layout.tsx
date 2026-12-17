import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@/components/Analytics";
import { GA_MEASUREMENT_ID } from "@/lib/tracking";
import { contactEmail, ogImage, siteDescription, siteName, siteTitle, siteUrl, studioName } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Mono labels sit all over the first screen (stage meta, stats, clock).
// It preloads with Inter: leaving it unpreloaded made the fallback swap
// shift the whole bento stage (desktop CLS 0.174, almost all of it this).
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: "%s | Marco Serrano",
  },
  description: siteDescription,
  keywords: [
    "Serrano Signal",
    "Marco Serrano",
    "product design Orlando",
    "web design Orlando",
    "UI UX design",
    "workflow tools",
    "booking flow design",
    "landing page design",
    "freelance product designer",
    "remote product designer",
  ],
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: studioName,
  category: "Product and web design",
  alternates: { canonical: "/" },
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "/",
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
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  other: { "contact:email": contactEmail },
};

const goatCode = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE;

// Theme order: ?theme=dark or ?theme=ios query override, then the saved
// toggle choice, then the OS preference. The query override is not saved.
const themeInitScript = `
(function(){
  try {
    var q = new URLSearchParams(window.location.search).get("theme");
    var saved = JSON.parse(localStorage.getItem("marco-portfolio-v1") || "{}");
    var t = q === "ios" || q === "dark"
      ? q
      : saved.theme === "ios" || saved.theme === "dark"
        ? saved.theme
        : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "ios");
    document.documentElement.dataset.theme = t;
    var palettes = ["porcelain", "midnight", "bone"];
    var palette = palettes.indexOf(q) >= 0 ? q : palettes.indexOf(saved.palette) >= 0 ? saved.palette : null;
    if (palette && q !== "light" && q !== "dark" && q !== "ios" && q !== "lime" && q !== "default") {
      document.documentElement.dataset.palette = palette;
    }
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
  }
})();
`;


// GA4 Google tag, loaded once. Do Not Track / Global Privacy Control
// visitors never load gtag.js and never send data. send_page_view is off
// because components/Analytics.tsx sends page_view per App Router route.
const gaInitScript = `
(function(){
  try {
    if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "${GA_MEASUREMENT_ID}", { send_page_view: false });
    // Queue events immediately, load gtag.js at idle so analytics never
    // competes with first paint or hydration. Queued page_view and
    // action events flush when the tag arrives.
    var load = function(){
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}";
      document.head.appendChild(s);
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(load, { timeout: 3000 });
    } else if (document.readyState === "complete") {
      window.setTimeout(load, 0);
    } else {
      window.addEventListener("load", function(){ window.setTimeout(load, 0); }, { once: true });
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: gaInitScript }} />
      </head>
      <body>
        {/* Netlify Forms detection: Netlify scans the static HTML at deploy
            time, so this hidden form registers "serrano-brief" with the
            exact field names components/ContactForm.tsx posts. Keep the
            field names in sync with that form. */}
        <form
          name="serrano-brief"
          method="POST"
          data-netlify="true"
          {...{ "netlify-honeypot": "bot-field" }}
          hidden
          aria-hidden="true"
        >
          <input type="hidden" name="form-name" value="serrano-brief" />
          <input type="text" name="name" />
          <input type="email" name="email" />
          <input type="text" name="starting_point" />
          <input type="text" name="timeline" />
          <input type="url" name="link" />
          <textarea name="message" />
          <input type="text" name="bot-field" />
        </form>
        {children}
        <Analytics />
        {goatCode ? (
          <Script
            data-goatcounter={`https://${goatCode}.goatcounter.com/count`}
            src="https://gc.zgo.at/count.js"
            strategy="lazyOnload"
          />
        ) : null}
      </body>
    </html>
  );
}
