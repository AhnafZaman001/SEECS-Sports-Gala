import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Gallery from "@/components/Gallery";
import Page from "@/components/Page";
import { getMedia, getPosts } from "@/lib/content";

export const metadata: Metadata = { title: "Pre-gala" };
export const dynamic = "force-dynamic";

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });

// Information and media only: no brackets or tournament features.
export default async function PreGala() {
  const [posts, media] = await Promise.all([getPosts(), getMedia("pregala")]);
  return (
    <Page chapter="03" wide>
      <p className="tape">Warm-up</p>
      <h1>Pre-gala</h1>

      <h2>Information</h2>
      <Empty items={posts} soon="Pre-gala announcements will be posted here." />
      {posts?.map((p) => (
        <article className="panel" key={p.id}>
          <h3>{p.title}</h3>
          {p.event_date && <p className="muted">{formatDate(p.event_date)}</p>}
          <p className="pre">{p.body}</p>
        </article>
      ))}

      <h2>Media</h2>
      <Empty items={media} soon="Pre-gala photos and videos will appear here." />
      {media && <Gallery items={media} />}
    </Page>
  );
}
