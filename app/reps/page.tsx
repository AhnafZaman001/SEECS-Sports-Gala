/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Page from "@/components/Page";
import { getReps } from "@/lib/content";
import { sized } from "@/lib/images";

export const metadata: Metadata = { title: "Batch representatives" };
export const dynamic = "force-dynamic";

export default async function Reps() {
  const reps = await getReps();
  return (
    <Page chapter="05" wide>
      <p className="tape">Your voice</p>
      <h1>Batch representatives</h1>
      <Empty items={reps} soon="Representatives for each batch will be listed here." />
      {Boolean(reps?.length) && (
        <ul className="faces">
          {reps!.map((r) => (
            <li key={r.id}>
              {r.photo_url ? (
                <img className="photo" src={sized(r.photo_url, 500)} alt={r.name} loading="lazy" />
              ) : (
                <i />
              )}
              <strong>{r.name}</strong>
              <span className="muted">{r.batch}</span>
              <a href={`mailto:${r.email}`}>{r.email}</a>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
