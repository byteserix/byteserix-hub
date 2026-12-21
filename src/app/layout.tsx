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
  title: {
    default: "ByteSerix — Precision Local-First Engineering Workbench",
    template: "%s · ByteSerix",
  },
  description:
    "Open-source, browser-local developer workbench. Convert JSON/YAML/TOML, inspect JWTs, test regex, parse cron, encode data, generate IDs, diff text, and convert timestamps with 0 KB leaving your browser.",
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
      </head>
      <body className="min-h-screen bg-bg font-sans text-ink antialiased">
        <ThemeProvider>
          <FavoritesProvider>
            <div className="flex min-h-screen flex-col">
              <Topbar />
              <div className="flex min-w-0 flex-1 flex-col">{children}</div>
              <SuiteFooter
                appId="hub"
                moduleLabel="DevToolbox v1.0"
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
