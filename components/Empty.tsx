// "Coming soon" when there is no content yet; an error message when it could not be loaded.
export default function Empty({ items, soon }: { items: unknown[] | null; soon: string }) {
  if (items === null) return <p className="notice" role="alert">This section could not be loaded. Please try again.</p>;
  if (items.length) return null;
  return (
    <div className="soon">
      <p className="soon-title">Coming soon</p>
      <p>{soon}</p>
    </div>
  );
}
