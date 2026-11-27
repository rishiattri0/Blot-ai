export default function TornEdge({
  flip = false,
  fill = "var(--paper)",
}: {
  flip?: boolean;
  fill?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="block h-2.5 w-full"
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      <path
        d="M0 10V6l9-3 8 5 10-6 9 6 11-4 7 5 12-6 9 5 10-3 9 5 12-6 8 5 10-4 11 5 9-6 10 5 11-3 8 6 10-5 11 3 9-6 10 5 12-4 8 5 10-6 9 5 11-3 9 6 10-5 9 3 10-5 9 5 10-3 9 6 10-5 9 3 11-5 9 6 10-4 9 5 10-6 9 5 11-3 9 5 10-6 9 5 10-4 9 5 9-6 10 5V10Z"
        fill={fill}
        stroke="var(--ink)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}
