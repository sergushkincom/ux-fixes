import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { homeIntro, siteName } from "@/content/site";
import { shareImage, siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: siteName,
    template: `%s · ${siteName}`,
  },
  description: homeIntro,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: siteName,
    description: homeIntro,
    siteName,
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: homeIntro,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
