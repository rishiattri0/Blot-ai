"use client";

interface ContourBlotProps {
  /** 0 fully exhaled → 1 fully inhaled. */
  openness: number;
  className?: string;
}

const RINGS = [0, 1, 2, 3, 4, 5, 6, 7];

export default function ContourBlot({ openness, className = "" }: ContourBlotProps) {
  const swell = 0.86 + openness * 0.28;

  return (
    <svg
      viewBox="0 0 220 200"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <ellipse
        cx="110"
        cy="176"
        rx={54 * swell}
        ry="7"
        fill="var(--ink)"
        opacity="0.12"
      />
      {RINGS.map((ring) => {
        const base = 30 + ring * 9.5;
        const rx = base * swell;
        const ry = base * 0.8 * swell;
        const wobble = (ring % 2 === 0 ? 1 : -1) * (1.5 + ring * 0.25);
        return (
          <ellipse
            key={ring}
            cx={110 + wobble}
            cy={98 - ring * 0.6}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={ring === 0 ? 2 : 1.4}
            strokeDasharray={ring % 3 === 0 ? "none" : ring % 3 === 1 ? "9 5" : "2 6"}
            opacity={0.9 - ring * 0.085}
            style={{
              transform: `rotate(${ring % 2 === 0 ? -1.4 : 1.1}deg)`,
              transformOrigin: "110px 98px",
              transition: "none",
            }}
          />
        );
      })}
      <ellipse cx="110" cy="98" rx="17" ry="14" fill="var(--ink)" />
      <ellipse cx="104" cy="94" rx="4" ry="5" fill="var(--paper)" />
      <ellipse cx="116" cy="94" rx="4" ry="5" fill="var(--paper)" />
      <path
        d="M104 104q6 5 12 0"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
