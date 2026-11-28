import Splatter from "./Splatter";

// Editorial page opener: tape kicker, oversized title, chapter numeral.
// data-vt-target marks it as the landing spot for the "expand" page transition.
export default function Masthead({
  kicker, title, lede, number, tone = "ink", splatter = false, children,
}: {
  kicker: string; title: string; lede?: string; number: string;
  tone?: "ink" | "smoke" | "chalk" | "blaze"; splatter?: boolean; children?: React.ReactNode;
}) {
  return (
    <header className={`masthead band-${tone}`} data-vt-target>
      {splatter && <Splatter />}
      <div className="masthead-inner">
        <p className="tape">{kicker}</p>
        <h1>{title}</h1>
        {lede && <p className="lead">{lede}</p>}
        {children}
        <span className="masthead-num" aria-hidden="true">{number}</span>
      </div>
    </header>
  );
}
