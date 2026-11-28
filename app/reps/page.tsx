/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import { getReps } from "@/lib/content";
import { sized } from "@/lib/images";

export const metadata: Metadata = { title: "Batch representatives" };
export const dynamic = "force-dynamic";

export default async function Reps() {
  const reps = await getReps();
  return (
    <Page bare>
      <Masthead kicker="Your voice" title="Batch representatives" lede="Find the person speaking for your batch." number="05" />
      <section className="section">
        <Empty items={reps} soon="Representatives for each batch will be listed here." />
        {Boolean(reps?.length) && (
          <ul className="faces faces-full">
            {reps!.map((r) => (
              <li key={r.id}>
                {r.photo_url ? (
                  <img className="photo" src={sized(r.photo_url, 500)} alt={r.name} loading="lazy" />
                ) : (
                  <i />
                )}
                <span className="faces-batch">{r.batch}</span>
                <strong>{r.name}</strong>
                <a href={`mailto:${r.email}`}>{r.email}</a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}
