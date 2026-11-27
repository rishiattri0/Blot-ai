export default function DoodleLoader({ label = "Inking the page…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
      <svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true">
        <path
          d="M60 18c24 0 38 16 38 38 0 23-17 39-38 39S22 79 22 57c0-22 14-39 38-39Z"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2"
          className="loader-doodle"
          strokeLinecap="round"
        />
        <ellipse cx="48" cy="54" rx="4" ry="5" fill="var(--ink)" />
        <ellipse cx="72" cy="54" rx="4" ry="5" fill="var(--ink)" />
        <path
          d="M50 68q10 8 20 0"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <p className="mono text-[color:var(--grey)]">{label}</p>
    </div>
  );
}
