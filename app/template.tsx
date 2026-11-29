// Re-mounts on every navigation, so each page plays one short swipe-in (see .page-swipe in globals.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-swipe">{children}</div>;
}
