/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Gallery from "@/components/Gallery";
import Page from "@/components/Page";
import Splatter from "@/components/Splatter";
import SportronCards from "@/components/SportronCards";
import { getMedia, getPosts, getReps, getSponsors } from "@/lib/content";
import { sized } from "@/lib/images";
import { SPORTRON_PLAY_URL } from "@/lib/links";

export const dynamic = "force-dynamic";

function Band({
  number, title, tone, children,
}: {
  number: string; title: string; tone: "ink" | "smoke" | "chalk" | "blaze"; children: React.ReactNode;
}) {
  return (
    <section className={`band band-${tone}`}>
      <div className="band-inner">
        <div className="band-head">
          <h2>{title}</h2>
          <span aria-hidden="true">{number}</span>
        </div>
        {children}
      </div>
    </section>
  );
}

// Six chapters that start dark and end orange.
export default async function Home() {
  const [posts, media, reps, sponsors] = await Promise.all([getPosts(), getMedia("gala", 6), getReps(), getSponsors()]);

  return (
    <Page chapter="01" bare>
      <section className="band band-ink band-hero">
        <Splatter />
        <div className="band-inner">
          <p className="tape">Stalls wanted</p>
          <h1>SEECS<br />Sports Gala<br /><span>Settle it.</span></h1>
          <div className="actions">
            <Link href="/stalls" className="button">Register your stall here</Link>
            <Link href="/matches" className="button button-ghost">Matches &amp; results</Link>
          </div>
        </div>
      </section>

      <Band number="02" title="Follow the matches" tone="smoke">
        <SportronCards />
        <p>
          <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer" className="button button-ghost">
            Get it on Google Play
          </a>
        </p>
      </Band>

      <Band number="03" title="Pre-gala" tone="ink">
        {posts?.length ? (
          <div className="cards">
            {posts.slice(0, 3).map((p) => (
              <article className="panel" key={p.id}>
                <h3>{p.title}</h3>
                <p className="clamp">{p.body}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="lead">Warm-up events, photos and announcements before the gala begins.</p>
        )}
        <p><Link href="/pre-gala" className="button">See pre-gala</Link></p>
      </Band>

      <Band number="04" title="Media" tone="chalk">
        {media?.length ? (
          <Gallery items={media} />
        ) : (
          <p className="lead">Photos and videos from the gala will land here.</p>
        )}
        <p><Link href="/media" className="button">Open the gallery</Link></p>
      </Band>

      <Band number="05" title="Batch representatives" tone="smoke">
        {reps?.length ? (
          <ul className="faces">
            {reps.slice(0, 8).map((r) => (
              <li key={r.id}>
                {r.photo_url ? <img className="photo" src={sized(r.photo_url, 240)} alt="" loading="lazy" /> : <i />}
                <strong>{r.name}</strong>
                <span className="muted">{r.batch}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="lead">Find the person speaking for your batch.</p>
        )}
        <p><Link href="/reps" className="button">Meet the reps</Link></p>
      </Band>

      <Band number="06" title="Take your place" tone="blaze">
        <p className="lead">Run a stall at the gala, or back it as a sponsor.</p>
        {Boolean(sponsors?.length) && (
          <p className="lead">With thanks to {sponsors!.map((s) => s.name).join(", ")}.</p>
        )}
        <div className="actions">
          <Link href="/stalls" className="button button-dark">Register your stall</Link>
          <Link href="/sponsors" className="button button-outline-dark">Sponsors</Link>
        </div>
      </Band>
    </Page>
  );
}
