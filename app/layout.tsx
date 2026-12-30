import type { Metadata } from "next";
import { Caveat, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { ConsentBanner } from "@/components/ConsentBanner";
import { MobileLoader } from "@/components/MobileLoader";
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

// Handwritten face for the Ideas and Right now notes only.
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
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
    "UI/UX designer Orlando",
    "digital marketing strategist Orlando",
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
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "/",
    siteName,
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
    var palettes = ["porcelain", "midnight", "bone", "deep-forest", "mono"];
    // Deep Forest is the default palette. Only explicit choices saved at
    // paletteVersion 2 are honored; legacy saves (palette: null from the
    // old toggle, or an old preview palette) migrate to Deep Forest.
    // ?theme=lime|default is a one-load escape and is never persisted.
    var palette;
    if (palettes.indexOf(q) >= 0) palette = q;
    else if (q === "lime" || q === "default" || q === "none") palette = null;
    else if (saved.paletteVersion === 2 && palettes.indexOf(saved.palette) >= 0) palette = saved.palette;
    else if (saved.paletteVersion === 2 && saved.palette === null) palette = null;
    else palette = "deep-forest";
    if (palette) document.documentElement.dataset.palette = palette;
    if (q !== "lime" && q !== "default" && q !== "none" && saved.paletteVersion !== 2) {
      saved.palette = palette;
      saved.paletteVersion = 2;
      localStorage.setItem("marco-portfolio-v1", JSON.stringify(saved));
    }
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
  }
})();
`;


export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${caveat.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* No analytics script in the initial HTML. GA4 loads only after
            the visitor accepts in ConsentBanner; decline, Do Not Track,
            or Global Privacy Control means it never loads. */}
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
        <MobileLoader />
        <Analytics />
        <ConsentBanner />
      </body>
    </html>
  );
}
