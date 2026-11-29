// Page body. The header and nav are in the root layout (components/SiteNav.tsx).
export default function Page({
  children,
  wide = false,
  bare = false,
  gradient = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
  bare?: boolean; // full-width sections manage their own layout
  gradient?: boolean; // home: one smooth black-to-orange gradient behind all chapters
}) {
  const cls = bare ? `bands${gradient ? " bands-gradient" : ""}` : wide ? "main main-wide" : "main";
  return <main className={cls}>{children}</main>;
}
