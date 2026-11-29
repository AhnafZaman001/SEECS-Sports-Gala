import { getSportronLinks } from "@/lib/content";

// Editorial index rows (no boxes): title, note, arrow that slides on hover.
export default async function SportronCards() {
  const links = await getSportronLinks();
  const rows = [
    ["Teams", "Every team and player entry for the gala.", links.teams],
    ["Fixtures & schedule", "Who plays next, and the tournament brackets.", links.schedule],
    ["Results", "Live scores and final results.", links.results],
  ];
  return (
    <ol className="index">
      {rows.map(([title, text, href]) => (
        <li key={title}>
          <a href={href} target="_blank" rel="noopener noreferrer">
            <span className="index-title">{title}</span>
            <span className="index-text">{text}</span>
            <span className="index-arrow" aria-hidden="true">→</span>
            <span className="sr-only">(opens Sportron)</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
