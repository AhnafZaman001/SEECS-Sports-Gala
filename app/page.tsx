/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Gallery from "@/components/Gallery";
import Page from "@/components/Page";
import RoadMap from "@/components/RoadMap";
import Splatter from "@/components/Splatter";
import SportronCards from "@/components/SportronCards";
import SpotlightHero from "@/components/SpotlightHero";
import TiltCard from "@/components/TiltCard";
import { getMedia, getPosts, getReps, getSponsors } from "@/lib/content";
import { sized } from "@/lib/images";
import { SPORTRON_PLAY_URL } from "@/lib/links";

export const dynamic = "force-dynamic";

function Band({
  number, title, tone, source, children,
}: {
  number: string; title: string; tone: "ink" | "smoke" | "chalk" | "blaze"; source?: boolean; children: React.ReactNode;
}) {
  return (
    <section className={`band band-${tone}`} data-vt-source={source || undefined}>
      <div className="band-inner">
        <div className="band-head">
          <span aria-hidden="true">{number}</span>
          <h2>{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

const MARQUEE = ["Settle it", "Stalls wanted", "Follow the matches", "Pre-gala", "Batch reps", "Sponsors"];

// Six chapters that start dark and end orange, with the road to the gala after the hero.
export default async function Home() {
  const [posts, media, reps, sponsors] = await Promise.all([getPosts(), getMedia("gala", 6), getReps(), getSponsors()]);

  return (
    <Page bare>
      <SpotlightHero>
        <Splatter />
        <div className="band-inner hero-inner">
          <p className="tape">Stalls wanted</p>
          <h1 className="hero-title">
            <span>SEECS</span>
            <span>Sports</span>
            <span>Gala</span>
            <em>Settle it.</em>
          </h1>
          <div className="hero-foot">
            <p className="lead">Run a stall, follow every match, find your batch rep. One gala, one place.</p>
            <div className="actions">
              <Link href="/stalls" className="button">Register your stall here</Link>
              <Link href="/matches" className="button button-ghost">Matches &amp; results</Link>
            </div>
          </div>
        </div>
      </SpotlightHero>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k}>{MARQUEE.map((w) => <b key={w}>{w}</b>)}</span>
          ))}
        </div>
      </div>

      <section className="band band-ink">
        <div className="band-inner split">
          <div className="split-side">
            <p className="kicker">The season</p>
            <h2>Road to the gala</h2>
            <p className="muted">Dates are added as organizers announce them.</p>
          </div>
          <RoadMap />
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
          <div className="articles">
            {posts.slice(0, 3).map((p, i) => (
              <article key={p.id}>
                <span className="articles-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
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

      <Band number="04" title="Media" tone="chalk" source>
        {media?.length ? (
          <Gallery items={media} idPrefix="home" />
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
        <div className="take">
          <TiltCard className="take-card">
            <p className="kicker">Stalls</p>
            <h3>Run a stall at the gala</h3>
            <p>Students and outside vendors welcome.</p>
            <Link href="/stalls" className="button button-dark">Register your stall</Link>
          </TiltCard>
          <TiltCard className="take-card take-card-ghost" data-vt-source>
            <p className="kicker">Sponsors</p>
            <h3>Back the gala</h3>
            <p>
              {sponsors?.length
                ? `With thanks to ${sponsors.map((s) => s.name).join(", ")}.`
                : "See who is backing this year's gala."}
            </p>
            <Link href="/sponsors" className="button button-outline-dark">Sponsors</Link>
          </TiltCard>
        </div>
      </Band>
    </Page>
  );
}
