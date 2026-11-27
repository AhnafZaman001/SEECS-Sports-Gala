/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Page from "@/components/Page";
import Splatter from "@/components/Splatter";
import { getSponsors } from "@/lib/content";
import { sized } from "@/lib/images";

export const metadata: Metadata = { title: "Sponsors" };
export const dynamic = "force-dynamic";

export default async function Sponsors() {
  const sponsors = await getSponsors();
  return (
    <Page chapter="06" wide>
      <Splatter />
      <p className="tape">Backers</p>
      <h1>Sponsors</h1>
      <Empty items={sponsors} soon="Sponsors will be announced here once confirmed." />
      <div className="cards logos">
        {sponsors?.map((s) => (
          <article className="panel" key={s.id}>
            {s.logo_url && <img src={sized(s.logo_url, 600)} alt={`${s.name} logo`} loading="lazy" />}
            <h3>{s.name}</h3>
            {s.tier && <p className="muted">{s.tier}</p>}
            {s.website && <a href={s.website} target="_blank" rel="noopener noreferrer sponsored">Visit website</a>}
          </article>
        ))}
      </div>
    </Page>
  );
}
