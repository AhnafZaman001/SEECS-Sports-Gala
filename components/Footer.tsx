import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import { SPORTRON_PLAY_URL } from "@/lib/links";

type MatchLinks = { teams: string; schedule: string; results: string };

export default function Footer({ matches }: { matches: MatchLinks }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="logo" aria-label="SEECS Sports Gala, home" />
          <p className="footer-motto">Settle it.</p>
          <p className="muted">SEECS Sports Gala</p>
        </div>

        <nav className="footer-col" aria-label="Pages">
          <h2>Pages</h2>
          <ul>
            {ROUTES.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Stalls">
          <h2>Stalls</h2>
          <ul>
            <li><Link href="/stalls">Register a stall</Link></li>
            <li><Link href="/stalls/student">Student stall</Link></li>
            <li><Link href="/stalls/external">External stall</Link></li>
            <li><Link href="/stalls/status">Check application status</Link></li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Matches on Sportron">
          <h2>Matches</h2>
          <ul>
            <li><a href={matches.teams} target="_blank" rel="noopener noreferrer">Teams ↗</a></li>
            <li><a href={matches.schedule} target="_blank" rel="noopener noreferrer">Fixtures &amp; schedule ↗</a></li>
            <li><a href={matches.results} target="_blank" rel="noopener noreferrer">Results ↗</a></li>
            <li><a href={SPORTRON_PLAY_URL} target="_blank" rel="noopener noreferrer">Sportron on Google Play ↗</a></li>
          </ul>
        </nav>
      </div>
      <p className="footer-base">Fixtures and results powered by Sportron.</p>
    </footer>
  );
}
