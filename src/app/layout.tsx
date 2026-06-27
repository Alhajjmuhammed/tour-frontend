import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Tanzania Tourism Platform", template: "%s | Tanzania Tourism" },
  description: "Discover Tanzania's finest hotels, tours, and restaurants. Book verified experiences with AI-powered trip planning.",
  keywords: ["Tanzania", "tourism", "safari", "Zanzibar", "Kilimanjaro", "hotels", "tours"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tanzaniatourism.co.tz",
    siteName: "Tanzania Tourism Platform",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
