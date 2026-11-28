// Page body. The header and nav are in the root layout (components/SiteNav.tsx).
export default function Page({
  children,
  wide = false,
  bare = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
  bare?: boolean; // full-width sections manage their own layout
}) {
  return <main className={bare ? "bands" : wide ? "main main-wide" : "main"}>{children}</main>;
}
