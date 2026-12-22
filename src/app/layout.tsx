import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.schoolDisplayName} | ${SITE_CONFIG.society.name}`,
    template: `%s | ${SITE_CONFIG.schoolDisplayName}`,
  },
  description: `${SITE_CONFIG.schoolDisplayName} (${SITE_CONFIG.schoolSeoAlternateName}) — Telangana State Board (SSC) campuses operated by ${SITE_CONFIG.society.name}, established ${SITE_CONFIG.society.estYear} in Hyderabad.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${inter.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink-900 antialiased selection:bg-gold-100 selection:text-navy-900">
        {children}
      </body>
    </html>
  );
}
