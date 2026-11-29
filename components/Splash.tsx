/* Paint-splash shape filled with a photo (falls back to orange when there is none). */
const SHAPE =
  "M100.0 22.0 Q112.3 38.2 122.2 30.4 L132.1 22.6 Q130.3 54.7 147.9 44.6 L165.5 34.5 Q148.6 67.6 163.3 67.6 L178.1 67.6 Q159.9 88.1 176.5 94.0 L193.1 100.0 Q157.4 111.4 171.1 123.3 L184.7 135.1 Q149.6 133.1 158.1 149.9 L166.7 166.7 Q130.5 145.7 131.6 162.3 L132.7 179.0 Q111.8 159.3 105.9 175.6 L100.0 192.0 Q89.7 151.6 77.3 168.2 L64.9 184.7 Q68.0 147.9 49.9 158.1 L31.8 168.2 Q48.7 134.3 37.2 132.5 L25.7 130.8 Q43.0 111.3 23.2 105.7 L3.5 100.0 Q40.9 88.2 28.5 76.7 L16.0 65.2 Q51.0 67.3 41.5 49.6 L31.9 31.9 Q65.1 47.7 66.2 34.4 L67.3 21.1 Q89.1 45.1 94.5 33.5 L100.0 22.0Z";

export default function Splash({ src }: { src?: string }) {
  return (
    <svg className="splash" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <clipPath id="splash-clip">
          <path d={SHAPE} />
          <circle cx="186" cy="30" r="6" />
          <circle cx="14" cy="190" r="5" />
          <circle cx="196" cy="182" r="3" />
        </clipPath>
      </defs>
      <g clipPath="url(#splash-clip)">
        <rect width="200" height="200" className="splash-fill" />
        {src && <image href={src} width="200" height="200" preserveAspectRatio="xMidYMid slice" />}
      </g>
      <path d={SHAPE} className="splash-edge" />
    </svg>
  );
}
