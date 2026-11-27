export default function BlotMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={className}
      width="20"
      height="20"
    >
      <path
        d="M12 2.4c4.5 0 7.6 3 7.6 7.3 0 4.4-3.1 7.9-7.6 7.9S4.4 14.1 4.4 9.7C4.4 5.4 7.5 2.4 12 2.4Z"
        fill="currentColor"
      />
      <ellipse cx="9.4" cy="9.6" rx="1.5" ry="1.8" fill="var(--paper)" />
      <ellipse cx="14.6" cy="9.6" rx="1.5" ry="1.8" fill="var(--paper)" />
      <path
        d="M10 13.2c.6.8 3.4.8 4 0"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
