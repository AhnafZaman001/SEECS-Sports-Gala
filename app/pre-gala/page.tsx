import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Gallery from "@/components/Gallery";
import Masthead from "@/components/Masthead";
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
    <Page bare>
      <Masthead kicker="Warm-up" title="Pre-gala" lede="Warm-up events, photos and announcements before the gala begins." number="03" />

      <section className="section">
        <h2 className="section-title">Information</h2>
        <Empty items={posts} soon="Pre-gala announcements will be posted here." />
        {Boolean(posts?.length) && (
          <div className="articles articles-full">
            {posts!.map((p) => (
              <article key={p.id}>
                <p className="articles-date">{p.event_date ? formatDate(p.event_date) : "Announcement"}</p>
                <h3>{p.title}</h3>
                <p className="pre">{p.body}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">Media</h2>
        <Empty items={media} soon="Pre-gala photos and videos will appear here." />
        {media && <Gallery items={media} idPrefix="pregala" />}
      </section>
    </Page>
  );
}
