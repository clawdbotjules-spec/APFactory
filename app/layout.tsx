import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/layout/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  themeColor: "#0A0E17",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  manifest: "/manifest.webmanifest",
  title: {
    default: "21 Edge — Blackjack Card Counting Training",
    template: "%s · 21 Edge",
  },
  description:
    "Master basic strategy, Hi-Lo counting and the Illustrious 18. Train like a pro, then find the best games in the country.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "21 Edge — Count cards. Play sharp. Own the edge.",
    description:
      "The premium training platform for advantage players: strategy drills, counting practice, deviation indexes and a community casino map.",
    url: "https://21edge.app",
    siteName: "21 Edge",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
