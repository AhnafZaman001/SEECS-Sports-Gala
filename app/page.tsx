/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Countdown from "@/components/Countdown";
import Gallery from "@/components/Gallery";
import Page from "@/components/Page";
import RoadMap from "@/components/RoadMap";
import Splash from "@/components/Splash";
import TiltCard from "@/components/TiltCard";
import { getMedia, getPosts, getReps, getSponsors } from "@/lib/content";
import { sized } from "@/lib/images";
import { SPORTRON_PLAY_URL, SPORTRON_URL } from "@/lib/links";

export const dynamic = "force-dynamic";

function Band({
  title, tone, source, children,
}: {
  title: string; tone: "ink" | "smoke" | "chalk" | "blaze"; source?: boolean; children: React.ReactNode;
}) {
  return (
    <section className={`band band-${tone}`} data-vt-source={source || undefined}>
      <div className="band-inner">
        <div className="band-head"><h2>{title}</h2></div>
        {children}
      </div>
    </section>
  );
}

// Chapters that start dark and end orange, each at least one screen tall.
export default async function Home() {
  const [posts, media, reps, sponsors] = await Promise.all([getPosts(), getMedia("gala", 6), getReps(), getSponsors()]);
  const photo = media?.find((m) => m.kind === "image");

  return (
    <Page bare>
      <section className="hero">
        <svg className="spotlight-beam" viewBox="0 0 3787 2842" fill="none" aria-hidden="true">
          <defs>
            <filter id="spotlight-blur" x="0.86" y="0.84" width="3785" height="2840" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="151" />
            </filter>
          </defs>
          <ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" transform="matrix(-0.822 -0.569 -0.569 0.822 3631.88 2291.09)" filter="url(#spotlight-blur)" />
        </svg>
        <div className="band-inner hero-inner">
          <div className="hero-top">
            <h1 className="hero-title">
              <span>SEECS</span>
              <span>Sports</span>
              <span>Gala</span>
              <em>Settle it.</em>
            </h1>
            <Splash src={photo ? sized(photo.url, 900) : undefined} />
          </div>
          <div className="hero-foot">
            <p className="lead">Run a stall, follow every match, find your batch rep. One gala, one place.</p>
            <div className="actions">
              <Link href="/stalls" className="button">Register your stall here</Link>
              <Link href="/matches" className="button button-ghost">Matches &amp; results</Link>
            </div>
          </div>
        </div>
      </section>

      <Countdown />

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

      <Band title="Follow the matches" tone="smoke">
        <a className="bigline" href={SPORTRON_URL} target="_blank" rel="noopener noreferrer">
          Teams, fixtures and live results, all on <span>Sportron</span>
          <span className="bigline-arrow" aria-hidden="true">↗</span>
        </a>
        <p>
          <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer" className="button button-ghost">
            Get it on Google Play
          </a>
        </p>
      </Band>

      <Band title="Pre-gala" tone="ink">
        {posts?.length ? (
          <div className="articles">
            {posts.slice(0, 3).map((p) => (
              <article key={p.id}>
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

      <Band title="Media" tone="chalk" source>
        {media?.length ? (
          <Gallery items={media} idPrefix="home" />
        ) : (
          <p className="lead">Photos and videos from the gala will land here.</p>
        )}
        <p><Link href="/media" className="button">Open the gallery</Link></p>
      </Band>

      <Band title="Batch representatives" tone="smoke">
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

      <Band title="Take your place" tone="blaze">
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
