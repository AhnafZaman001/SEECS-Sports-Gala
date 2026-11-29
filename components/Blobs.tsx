// Decorative paint blobs (from the Settle It design): orange at the top right, chalk at the
// bottom left. components/ScrollFX.tsx drifts them in as their section scrolls into view.
export default function Blobs({ only }: { only?: "tr" | "bl" }) {
  return (
    <>
      {only !== "bl" && <span className="blob blob-tr" aria-hidden="true" />}
      {only !== "tr" && <span className="blob blob-bl" aria-hidden="true" />}
    </>
  );
}
