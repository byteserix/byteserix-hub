import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import {
  THEME_INIT_SCRIPT,
  ThemeProvider,
} from "@/components/providers/ThemeProvider";
import { FavoritesProvider } from "@/components/providers/FavoritesProvider";
import { Topbar } from "@/components/layout/Topbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { SuiteFooter } from "@/components/layout/SuiteFooter";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F4F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0F11" },
  ],
};

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://byteserix-hub.vercel.app"),
  title: {
    default: "ByteSerix Hub — Local-First Developer Apps, Tools & Status",
    template: "%s · ByteSerix",
  },
  description:
    "Solo-developer home for 8 open-source, local-first engineering apps and tools shipped under ByteSerix—visual studios, CLIs, browser utilities, changelog, roadmap, and live status.",
  keywords: [
    "ByteSerix",
    "developer tools",
    "local-first",
    "open source",
    "Schemata",
    "Slatework",
    "SnipStack",
    "DevToolbox",
    "status page",
  ],
  authors: [{ name: "ByteSerix", url: "https://github.com/byteserix" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "ByteSerix Hub",
    title: "ByteSerix Hub — Local-First Developer Apps, Tools & Status",
    description:
      "Explore 8 open-source, local-first engineering apps and tools shipped under ByteSerix with live health status, architecture docs, roadmap, and changelog.",
    url: "https://byteserix-hub.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "ByteSerix Hub — Local-First Developer Apps, Tools & Status",
    description:
      "8 open-source, local-first apps and developer utilities with zero telemetry and live health monitoring.",
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "ByteSerix Hub",
  url: "https://byteserix-hub.vercel.app",
  description:
    "Open-source, local-first developer apps, CLI tools, and engineering utilities shipped under ByteSerix.",
  author: {
    "@type": "Person",
    name: "ByteSerix",
    url: "https://github.com/byteserix",
  },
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
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-accent focus:bg-surface focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:font-medium focus:text-ink focus:shadow-md"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <FavoritesProvider>
            <div className="flex min-h-screen flex-col">
              <Topbar />
              <div
                id="main-content"
                tabIndex={-1}
                className="flex min-w-0 flex-1 flex-col outline-none"
              >
                {children}
              </div>
              <SuiteFooter
                appId="hub"
                moduleLabel="Hub & DevToolbox v2.0"
                repoUrl="https://github.com/byteserix/byteserix-hub"
              />
            </div>
            <CommandPalette />
          </FavoritesProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
