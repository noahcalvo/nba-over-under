import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { bootScript } from "@/lib/themes/boot";
import { THEMES } from "@/lib/themes/themes";
import { THEME_FONTS } from "./theme-fonts";
import "./globals.css";

// Body text uses 400–600; every bold (700) is set in the condensed display face, so Barlow 700 isn't loaded.
const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700"],
});

// Which team the viewer chose is only known in the browser (the shells are prerendered): this marks <html> from a cookie.
const themeBootScript = bootScript(Object.keys(THEMES));
const themeFontRules = Object.entries(THEME_FONTS)
  .map(([team, family]) => `[data-team="${team}"]{--font-title:${family}}`)
  .join("");

export const metadata: Metadata = {
  title: "Courtline",
  description: "Draft Overs and Unders on every NBA win total.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The boot script sets data-team before React hydrates.
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <style dangerouslySetInnerHTML={{ __html: themeFontRules }} />
      </head>
      <body className="min-h-full bg-ink-950 font-sans text-fog-50">{children}</body>
    </html>
  );
}
