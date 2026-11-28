import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Gallery from "@/components/Gallery";
import Masthead from "@/components/Masthead";
import Page from "@/components/Page";
import { getMedia } from "@/lib/content";

export const metadata: Metadata = { title: "Media" };
export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const media = await getMedia("gala");
  return (
    <Page bare>
      <Masthead kicker="Gallery" title="Gala media" lede="Photos and videos from the gala. Tap a photo to open it." number="04" tone="chalk" />
      <section className="section">
        <Empty items={media} soon="Photos and videos from the gala will be published here." />
        {media && <Gallery items={media} idPrefix="media" />}
      </section>
    </Page>
  );
}
