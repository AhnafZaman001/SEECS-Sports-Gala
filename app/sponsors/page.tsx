/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import TiltCard from "@/components/TiltCard";
import { getSponsors } from "@/lib/content";
import { sized } from "@/lib/images";

export const metadata: Metadata = { title: "Sponsors" };
export const dynamic = "force-dynamic";

export default async function Sponsors() {
  const sponsors = await getSponsors();
  return (
    <Page bare>
      <Masthead kicker="Backers" title="Sponsors" lede="The people and businesses backing this year's gala." number="06" tone="blaze" />
      <section className="section">
        <Empty items={sponsors} soon="Sponsors will be announced here once confirmed." />
        {Boolean(sponsors?.length) && (
          <div className="logos">
            {sponsors!.map((s) => (
              <TiltCard className="logo-card" key={s.id} max={8}>
                {s.logo_url && <img src={sized(s.logo_url, 600)} alt={`${s.name} logo`} loading="lazy" />}
                <div className="logo-meta">
                  {s.tier && <p className="kicker">{s.tier}</p>}
                  <h3>{s.name}</h3>
                  {s.website && <a href={s.website} target="_blank" rel="noopener noreferrer sponsored">Visit website</a>}
                </div>
              </TiltCard>
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}
