import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const description =
  "Portfolio of Yashraj Singh — AI Engineer and Computer Science student building deep learning systems, agentic protocols, and Linux-native developer tooling.";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://y4sh-codes.tech");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Yashraj Singh — AI Engineer & Systems Developer",
  description,
  applicationName: "Yashraj Singh",
  authors: [{ name: "Yashraj Singh" }],
  creator: "Yashraj Singh",
  keywords: [
    "Yashraj Singh",
    "AI Engineer",
    "Machine Learning",
    "Deep Learning",
    "Agentic Systems",
    "Linux",
    "Portfolio",
    "Kolkata",
    "India",
  ],
  openGraph: {
    title: "Yashraj Singh — AI Engineer & Systems Developer",
    description,
    type: "website",
    locale: "en_US",
    siteName: "Yashraj Singh",
    images: [
      {
        url: "/images/og.png",
        width: 1200,
        height: 630,
        alt: "Yashraj Singh — AI Engineer & Systems Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yashraj Singh — AI Engineer & Systems Developer",
    description,
    creator: "@y4sh_codes",
    images: ["/images/og.png"],
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060708" },
    { media: "(prefers-color-scheme: light)", color: "#f5f4f0" },
  ],
  colorScheme: "dark light",
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Yashraj Singh",
  jobTitle: "AI Engineer",
  description,
  email: "mailto:yashrajsingh231105@gmail.com",
  url: "https://y4sh-codes.tech",
  sameAs: [
    "https://github.com/y4sh-codes",
    "https://www.linkedin.com/in/y4sh-codes",
    "https://x.com/y4sh_codes",
    "https://leetcode.com/u/Yashraj2311/",
  ],
  knowsAbout: [
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Software Engineering",
    "Linux",
  ],
};

const themeInitScript = `
(() => {
  try {
    const saved = localStorage.getItem("portfolio-theme");
    const theme = saved === "light" || saved === "dark" ? saved : "dark";
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(theme);
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((meta) => {
      meta.removeAttribute("media");
      meta.setAttribute("content", theme === "light" ? "#f5f4f0" : "#060708");
    });
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link
          rel="preload"
          href="/geist.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-void text-paper font-sans antialiased selection:bg-accent selection:text-void">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[90] -translate-y-24 rounded-full bg-paper px-4 py-2 font-mono text-xs font-medium text-void transition-transform focus:translate-y-0"
        >
          skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <Analytics />
      </body>
    </html>
  );
}
