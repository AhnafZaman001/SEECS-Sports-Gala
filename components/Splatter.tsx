// Decorative paint splatter. Positioned on the page edges, behind content.
export default function Splatter({ side = "right" }: { side?: "left" | "right" }) {
  return (
    <svg className={`splatter splatter-${side}`} viewBox="0 0 100 200" aria-hidden="true">
      <path d="M48 62l9 14 15-6-4 16 18 5-17 9 8 15-18-4-3 19-10-15-14 9 3-17-17-4 16-9-9-14 17 3z" />
      <circle cx="20" cy="30" r="5" /><circle cx="70" cy="40" r="3" /><circle cx="14" cy="140" r="7" />
      <circle cx="52" cy="165" r="2.5" /><circle cx="33" cy="12" r="2" /><circle cx="30" cy="185" r="4" />
    </svg>
  );
}
