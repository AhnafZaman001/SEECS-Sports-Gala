import type { Metadata } from "next";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import SportronCards from "@/components/SportronCards";
import { SPORTRON_PLAY_URL } from "@/lib/links";

export const metadata: Metadata = { title: "Matches" };
export const dynamic = "force-dynamic";

export default function Matches() {
  return (
    <Page bare>
      <Masthead
        kicker="On Sportron"
        title="Teams, fixtures and results"
        lede="Gala matches are run on Sportron: teams, brackets, schedule and live scores."
        number="02"
        tone="smoke"
        splatter
      />
      <section className="section">
        <SportronCards />
        <p>
          <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer" className="button">
            Get it on Google Play
          </a>
        </p>
      </section>
    </Page>
  );
}
