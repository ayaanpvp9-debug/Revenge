/** Shared SVG filters for genuine directional motion blur on selected cinematic layers. */
export default function MotionFilters() {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: "absolute", pointerEvents: "none", overflow: "hidden" }}
    >
      <defs>
        <filter id="mb-hero-h" x="-20%" y="-10%" width="140%" height="120%">
          <feGaussianBlur stdDeviation="20 0" />
        </filter>
        <filter id="mb-text-v" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="0 9" />
        </filter>
        <filter id="mb-soft-h" x="-15%" y="-10%" width="130%" height="120%">
          <feGaussianBlur stdDeviation="9 0" />
        </filter>
      </defs>
    </svg>
  );
}
