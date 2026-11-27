export default function PaperHatBlot({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 230"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <ellipse cx="120" cy="208" rx="66" ry="8" fill="var(--ink)" opacity="0.12" />
      <path
        d="M120 58c42 0 70 29 70 68 0 40-30 68-70 68s-70-28-70-68c0-39 28-68 70-68Z"
        fill="var(--ink)"
      />
      {/* oversized newspaper hat */}
      <g>
        <path
          d="M44 74 L120 4 L196 74 L183 90 L120 62 L57 90 Z"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M120 4 L120 62" stroke="var(--ink)" strokeWidth="2" />
        <path
          d="M84 34h58M78 46h70M72 58h76"
          stroke="var(--ink)"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <text
          x="120"
          y="30"
          textAnchor="middle"
          fontFamily="var(--font-jetbrains), monospace"
          fontSize="9"
          letterSpacing="2"
          fill="var(--ink)"
        >
          404
        </text>
      </g>
      <ellipse cx="94" cy="118" rx="14" ry="16" fill="var(--paper)" />
      <ellipse cx="146" cy="118" rx="14" ry="16" fill="var(--paper)" />
      <circle cx="94" cy="122" r="5.5" fill="var(--ink)" />
      <circle cx="146" cy="122" r="5.5" fill="var(--ink)" />
      <path
        d="M104 152q16 -10 32 0"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M168 168q18 6 26 22"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.6"
        strokeDasharray="4 6"
        opacity="0.5"
      />
    </svg>
  );
}
