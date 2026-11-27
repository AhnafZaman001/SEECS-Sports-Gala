import { getSportronLinks } from "@/lib/content";

export default async function SportronCards() {
  const links = await getSportronLinks();
  const cards = [
    ["Teams", "Every team and player entry for the gala.", links.teams],
    ["Fixtures & schedule", "Who plays next, and the tournament brackets.", links.schedule],
    ["Results", "Live scores and final results.", links.results],
  ];
  return (
    <div className="cards">
      {cards.map(([title, text, href]) => (
        <a className="panel panel-link" key={title} href={href} target="_blank" rel="noopener noreferrer">
          <h3>{title}</h3>
          <p className="muted">{text}</p>
          <span className="arrow">View on Sportron →</span>
        </a>
      ))}
    </div>
  );
}
