import type { Metadata } from "next";
import { Anton, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import TransitionProvider from "@/components/transitions/TransitionProvider";
import { SPORTRON_PLAY_URL, SPORTRON_URL } from "@/lib/links";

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${barlow.variable}`}>
      <body>
        <TransitionProvider>
          <SiteNav />
          {children}
        </TransitionProvider>
        <footer className="footer">
          <div className="footer-rule">
            <span className="footer-motto">Settle It.</span>
            <nav aria-label="Sportron">
              <a href={SPORTRON_URL} target="_blank" rel="noopener noreferrer">Powered by Sportron</a>
              <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer">Get it on Google Play</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
