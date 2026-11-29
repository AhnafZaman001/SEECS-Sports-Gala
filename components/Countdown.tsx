import { nextMilestone } from "@/lib/roadmap";

// Slim strip under the hero: the next dated milestone and how far away it is.
export default function Countdown() {
  const m = nextMilestone();
  const when = !m ? "" : m.days === 0 ? "Today" : m.days === 1 ? "Tomorrow" : `In ${m.days} days`;
  return (
    <div className="countdown">
      <div className="countdown-inner">
        {m ? (
          <>
            <span className="countdown-when">{when}</span>
            <span className="countdown-what">{m.title}</span>
            <span className="countdown-date">{m.date}</span>
          </>
        ) : (
          <span className="countdown-what">Next dates will be announced soon</span>
        )}
      </div>
    </div>
  );
}
