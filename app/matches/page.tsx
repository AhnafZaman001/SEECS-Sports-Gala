import type { Metadata } from "next";
import Page from "@/components/Page";
import Splatter from "@/components/Splatter";
import SportronCards from "@/components/SportronCards";
import { SPORTRON_PLAY_URL } from "@/lib/links";

export const metadata: Metadata = { title: "Matches" };
export const dynamic = "force-dynamic";

export default function Matches() {
  return (
    <Page chapter="02" wide>
      <Splatter />
      <p className="tape">On Sportron</p>
      <h1>Teams, fixtures and results</h1>
      <p className="lead">Gala matches are run on Sportron: teams, brackets, schedule and live scores.</p>
      <SportronCards />
      <p>
        <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer" className="button">
          Get it on Google Play
        </a>
      </p>
    </Page>
  );
}
