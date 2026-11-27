/* eslint-disable @next/next/no-img-element -- Cloudinary already resizes and optimizes. */
import type { Media } from "@/lib/content";
import { sized, videoPoster } from "@/lib/images";

export default function Gallery({ items }: { items: Media[] }) {
  return (
    <div className="gallery">
      {items.map((item) => (
        <figure key={item.id}>
          {item.kind === "video" ? (
            <video controls preload="none" poster={videoPoster(item.url)} src={item.url} />
          ) : (
            <a href={sized(item.url, 2000)} target="_blank" rel="noopener noreferrer">
              <img className="photo" src={sized(item.url, 700)} alt={item.caption || "Gala photo"} loading="lazy" />
            </a>
          )}
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
