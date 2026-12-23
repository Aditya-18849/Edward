import type { Metadata, Viewport } from "next";
import { Anton, Manrope, Space_Grotesk } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--anton" });
const manrope = Manrope({ subsets: ["latin"], variable: "--manrope" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--grotesk" });

const description =
  "Physique coaching by Edward Perez, NPC bodybuilder and founder of XFrame Athletics. Helping men build a dominant X-frame.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || process.env.URL || "http://localhost:3000"),
  title: { default: "XFrame Athletics | Edward Perez, physique coach", template: "%s | XFrame Athletics" },
  description,
  robots: site.demo ? { index: false, follow: false } : undefined,
  openGraph: { title: "XFrame Athletics", description, type: "website", siteName: "XFrame Athletics" },
};
export const viewport: Viewport = { themeColor: "#090a0b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${manrope.variable} ${grotesk.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
