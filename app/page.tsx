import Link from "next/link";
import Page from "@/components/Page";
import { SPORTRON_PLAY_URL, SPORTRON_URL } from "@/lib/links";

export default function Home() {
  return (
    <Page chapter="01" wide>
      <svg className="splatter splatter-right" viewBox="0 0 100 200" aria-hidden="true">
        <path d="M48 62l9 14 15-6-4 16 18 5-17 9 8 15-18-4-3 19-10-15-14 9 3-17-17-4 16-9-9-14 17 3z" />
        <circle cx="20" cy="30" r="5" /><circle cx="70" cy="40" r="3" /><circle cx="14" cy="140" r="7" />
        <circle cx="52" cy="165" r="2.5" /><circle cx="33" cy="12" r="2" /><circle cx="30" cy="185" r="4" />
      </svg>

      <section className="hero">
        <p className="tape">Stalls wanted</p>
        <h1>SEECS Sports Gala. <span>Settle it.</span></h1>
        <div className="actions">
          <Link href="/stalls" className="button">Register your stall here</Link>
          <Link href="/stalls/status" className="button button-ghost">Check stall status</Link>
        </div>
      </section>

      <section className="panel">
        <h2>Teams, fixtures and results</h2>
        <p>The schedule, brackets and live scores for gala matches are on Sportron.</p>
        <div className="actions">
          <a href={SPORTRON_URL} target="_blank" rel="noopener noreferrer" className="button">Open Sportron</a>
          <a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer" className="button button-ghost">
            Get it on Google Play
          </a>
        </div>
      </section>
    </Page>
  );
}
