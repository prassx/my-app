import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Hind, Rozha_One } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";

const hind = Hind({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind",
  display: "swap",
});

const rozha = Rozha_One({
  subsets: ["latin", "devanagari"],
  weight: "400",
  variable: "--font-rozha",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sitapur Samadhan · सीतापुर समाधान — citizen grievance desk",
    template: "%s | Sitapur Samadhan",
  },
  description:
    "Report a broken road, garbage, leaking pipeline or any civic problem in Sitapur district, Uttar Pradesh. The complaint is routed to the responsible government office with a deadline and escalation.",
};

export const viewport: Viewport = {
  themeColor: "#17233f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${hind.variable} ${rozha.variable}`}>
      <body className="flex min-h-screen flex-col bg-paper text-ink antialiased">
        <LanguageProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
