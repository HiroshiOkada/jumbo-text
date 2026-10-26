import type { GuideId } from "@/lib/glyphs";

export function GuideLines({ kind }: { kind: GuideId }) {
  if (kind === "none") return null;

  const frame = kind === "frame" || kind === "tian" || kind === "mi";
  const cross = kind === "cross" || kind === "tian" || kind === "mi";
  const diagonal = kind === "mi";

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {frame ? (
        <rect
          x="0.4"
          y="0.4"
          width="99.2"
          height="99.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.6"
        />
      ) : null}
      {cross ? (
        <>
          <line
            x1="50"
            y1="0"
            x2="50"
            y2="100"
            stroke="currentColor"
            strokeWidth="0.35"
          />
          <line
            x1="0"
            y1="50"
            x2="100"
            y2="50"
            stroke="currentColor"
            strokeWidth="0.35"
          />
        </>
      ) : null}
      {diagonal ? (
        <>
          <line
            x1="0"
            y1="0"
            x2="100"
            y2="100"
            stroke="currentColor"
            strokeWidth="0.3"
          />
          <line
            x1="100"
            y1="0"
            x2="0"
            y2="100"
            stroke="currentColor"
            strokeWidth="0.3"
          />
        </>
      ) : null}
    </svg>
  );
}
