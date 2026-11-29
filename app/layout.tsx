import type { Metadata } from "next";
import { Anton, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import TransitionProvider from "@/components/transitions/TransitionProvider";
import Footer from "@/components/Footer";
import ScrollFX from "@/components/ScrollFX";
import { getSportronLinks } from "@/lib/content";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const barlow = Barlow_Condensed({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-barlow",
});

export const metadata: Metadata = {
  title: { default: "SEECS Sports Gala", template: "%s | SEECS Sports Gala" },
  description: "Register your stall at the SEECS Sports Gala. Fixtures and results on Sportron.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const matches = await getSportronLinks();
  return (
    <html lang="en" className={`${anton.variable} ${barlow.variable}`}>
      <body>
        <TransitionProvider>
          <SiteNav matches={matches} />
          {children}
        </TransitionProvider>
        <Footer matches={matches} />
        <ScrollFX />
      </body>
    </html>
  );
}
