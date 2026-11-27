import type { Metadata } from "next";
import Empty from "@/components/Empty";
import Gallery from "@/components/Gallery";
import Page from "@/components/Page";
import { getMedia } from "@/lib/content";

export const metadata: Metadata = { title: "Media" };
export const dynamic = "force-dynamic";

export default async function MediaPage() {
  const media = await getMedia("gala");
  return (
    <Page chapter="04" wide>
      <p className="tape">Gallery</p>
      <h1>Gala media</h1>
      <Empty items={media} soon="Photos and videos from the gala will be published here." />
      {media && <Gallery items={media} />}
    </Page>
  );
}
