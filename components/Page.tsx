import Link from "next/link";

// Settle It kit: orange bar + event name top left, chapter number top right.
export default function Page({
  chapter,
  children,
  wide = false,
}: {
  chapter: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <>
      <header className="header">
        <Link href="/" className="brand">SEECS Sports Gala</Link>
        <span className="chapter" aria-hidden="true">{chapter}</span>
      </header>
      <main className={wide ? "main main-wide" : "main"}>{children}</main>
    </>
  );
}
