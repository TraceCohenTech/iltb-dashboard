import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});
const body = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://valueaddvc.com"),
  // Canonical (2026-10-15): this app is served at valueaddvc.com/iltb via a rewrite; without a
  // canonical, Google treated this vercel.app copy and the valueaddvc.com page as duplicates.
  alternates: { canonical: "https://valueaddvc.com/iltb" },
  title: "ILTB Decoded — Ten Years of Invest Like the Best",
  description:
    "Every episode of Patrick O'Shaughnessy's podcast, decoded into an interactive map: 476 conversations, the wisdom, the guests, the industries, and a decade of change.",
  openGraph: {
    title: "ILTB Decoded — Ten Years of Invest Like the Best",
    description:
      "476 episodes of Invest Like the Best, decoded into analytics, wisdom, and the kindness wall.",
    images: [{ url: "/iltb/og.png?v=2", width: 1200, height: 630, alt: "Invest Like the Best, ten years decoded: 476 conversations. Drawing of a sound wave." }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${body.variable}`}>
      <body className="bg-paper font-body text-ink-900 antialiased">{children}</body>
    </html>
  );
}
