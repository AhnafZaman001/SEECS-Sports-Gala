import Link from "next/link";
import SiteNav from "./SiteNav";

// Settle It kit: orange bar + event name top left, chapter number top right.
export default function Page({
  chapter,
  children,
  wide = false,
  bare = false,
}: {
  chapter: string;
  children: React.ReactNode;
  wide?: boolean;
  bare?: boolean; // full-width sections manage their own layout
}) {
  return (
    <>
      <header className="header">
        <Link href="/" className="brand">SEECS Sports Gala</Link>
        <span className="chapter" aria-hidden="true">{chapter}</span>
      </header>
      <SiteNav />
      <main className={bare ? "bands" : wide ? "main main-wide" : "main"}>{children}</main>
    </>
  );
}
