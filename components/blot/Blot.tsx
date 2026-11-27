"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { BlotMood } from "@/lib/blot/moods";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const BODIES = [
  "M100 26C137 24 165 52 167 91C169 130 141 159 100 160C59 161 31 132 33 92C35 53 63 28 100 26Z",
  "M100 24C139 25 166 53 167 93C168 131 140 162 99 161C58 160 30 131 33 90C35 51 62 23 100 24Z",
  "M99 27C136 23 164 51 168 90C172 128 140 158 101 161C61 163 32 133 32 93C32 54 61 30 99 27Z",
];

const BODY_TRANSFORM: Record<BlotMood, string> = {
  idle: "translateY(0px) scale(1, 1)",
  listening: "translateY(-4px) scale(1.015, 0.995)",
  thinking: "translateY(3px) scale(0.985, 0.975)",
  speaking: "translateY(-1px) scale(1, 1.012)",
  soft: "translateY(5px) scale(0.995, 0.965)",
  grounding: "translateY(7px) scale(1.01, 0.95)",
  sleeping: "translateY(11px) scale(1.025, 0.9)",
  joyful: "translateY(-9px) scale(0.97, 1.04)",
  poked: "translateY(2px) scale(1.045, 0.95)",
};

const MOUTH_OPEN: Record<number, { rx: number; ry: number }> = {
  0: { rx: 5, ry: 4 },
  1: { rx: 8.5, ry: 10 },
  2: { rx: 6.5, ry: 7 },
};

interface BlotProps {
  mood: BlotMood;
  onPoke?: () => void;
  className?: string;
  /** Restrict pupil travel for a calmer, smaller stage. */
  gazeRange?: number;
  /** Landing-page specimen: no pointer handling, no tab stop. */
  decorative?: boolean;
}

export default function Blot({
  mood,
  onPoke,
  className = "",
  gazeRange = 5,
  decorative = false,
}: BlotProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const reduced = usePrefersReducedMotion();
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [pokeCount, setPokeCount] = useState(0);
  const target = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);

  // Stepped 12fps boil: three hand-drawn body plates, swapped on the twos.
  useEffect(() => {
    if (reduced) return;
    let visible = !document.hidden;
    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);
    const timer = window.setInterval(() => {
      if (visible) setFrame((value) => (value + 1) % 3);
    }, 83);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  // Blink on an irregular rhythm.
  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(
        () => {
          setBlink(true);
          window.setTimeout(() => setBlink(false), 130);
          schedule();
        },
        2600 + Math.random() * 5200
      );
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [reduced]);

  useEffect(
    () => () => {
      if (raf.current !== null) window.cancelAnimationFrame(raf.current);
    },
    []
  );

  const track = useCallback(
    (clientX: number, clientY: number, element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((clientY - rect.top) / rect.height - 0.5) * 2;
      target.current = {
        x: Math.max(-1, Math.min(1, x)) * gazeRange,
        y: Math.max(-1, Math.min(1, y)) * (gazeRange * 0.72),
      };
      if (raf.current === null) {
        raf.current = window.requestAnimationFrame(() => {
          raf.current = null;
          setGaze(target.current);
        });
      }
    },
    [gazeRange]
  );

  const poke = () => {
    setPokeCount((value) => value + 1);
    onPoke?.();
  };

  const asleep = mood === "sleeping";
  const closed = asleep || blink;
  const drift = hovered || reduced ? 0 : Math.sin(frame * 2.1) * 0.8;
  const pupilX = gaze.x + drift;
  const pupilY = gaze.y;
  const openMouth = MOUTH_OPEN[frame] ?? MOUTH_OPEN[0];

  return (
    <button
      type="button"
      disabled={decorative}
      tabIndex={decorative ? -1 : undefined}
      aria-hidden={decorative || undefined}
      onClick={decorative ? undefined : poke}
      onPointerMove={
        decorative
          ? undefined
          : (event) => track(event.clientX, event.clientY, event.currentTarget)
      }
      onPointerEnter={decorative ? undefined : () => setHovered(true)}
      onPointerLeave={
        decorative
          ? undefined
          : () => {
              setHovered(false);
              target.current = { x: 0, y: 0 };
              setGaze({ x: 0, y: 0 });
            }
      }
      aria-label={decorative ? undefined : asleep ? "Poke Blot awake" : "Poke Blot"}
      className={`blot group relative block border-0 bg-transparent p-0 ${decorative ? "pointer-events-none cursor-default" : "cursor-pointer"} ${className}`}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" className="h-full w-full">
        <defs>
          <pattern
            id={`${uid}-dots`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(18)"
          >
            <circle cx="1.4" cy="1.4" r="0.85" fill="var(--paper)" />
            <circle cx="3.9" cy="3.9" r="0.6" fill="var(--paper)" />
          </pattern>
          <pattern
            id={`${uid}-hatch`}
            width="7"
            height="7"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--ink)" strokeWidth="1.1" />
          </pattern>
          <clipPath id={`${uid}-body-clip`}>
            <path d={BODIES[frame]} />
          </clipPath>
        </defs>

        {/* hatched ground shadow */}
        <ellipse cx="100" cy="172" rx="63" ry="9" fill={`url(#${uid}-hatch)`} opacity="0.55" />
        <ellipse cx="100" cy="172" rx="63" ry="9" fill="none" stroke="var(--ink)" strokeWidth="1" opacity="0.35" strokeDasharray="3 5" />

        <g
          style={{
            transform: BODY_TRANSFORM[mood],
            transformOrigin: "100px 160px",
            transition: "transform 480ms cubic-bezier(.22,.8,.2,1)",
          }}
        >
          {/* misregistered second impression */}
          <path
            d={BODIES[(frame + 1) % 3]}
            className="blot-misprint"
            style={{ transform: "translate(3px, -2px)" }}
          />

          <path d={BODIES[frame]} className="blot-body" />
          <path
            d={BODIES[frame]}
            fill={`url(#${uid}-dots)`}
            opacity="0.5"
            clipPath={`url(#${uid}-body-clip)`}
          />

          {/* face */}
          <g>
            {closed ? (
              <>
                <path
                  d="M70 92q10 6 20 0"
                  fill="none"
                  stroke="var(--paper)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M110 92q10 6 20 0"
                  fill="none"
                  stroke="var(--paper)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </>
            ) : (
              <>
                <ellipse cx="80" cy="90" rx="12" ry="14" className="blot-eye" />
                <ellipse cx="120" cy="90" rx="12" ry="14" className="blot-eye" />
                <g
                  className="blot-pupil"
                  style={{ transform: `translate(${pupilX}px, ${pupilY}px)` }}
                >
                  <circle cx="80" cy="91" r="5.2" />
                  <circle cx="120" cy="91" r="5.2" />
                </g>
              </>
            )}
          </g>

          {/* mouth */}
          {asleep ? null : mood === "speaking" ? (
            <ellipse
              cx="100"
              cy="119"
              rx={openMouth.rx}
              ry={openMouth.ry}
              fill="var(--paper)"
              stroke="var(--paper)"
              strokeWidth="2"
            />
          ) : mood === "listening" || mood === "poked" ? (
            <ellipse
              cx="100"
              cy="119"
              rx="5.5"
              ry="6.5"
              fill="var(--paper)"
            />
          ) : mood === "joyful" ? (
            <path
              d="M84 113q16 20 32 0"
              fill="var(--paper)"
              stroke="var(--paper)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : mood === "thinking" ? (
            <path d="M92 118q8 -5 16 1" className="blot-mouth" />
          ) : mood === "grounding" ? (
            <path d="M90 119h20" className="blot-mouth" />
          ) : mood === "soft" ? (
            <path d="M88 120q12 -8 24 0" className="blot-mouth" />
          ) : (
            <path d="M89 117q11 8 22 0" className="blot-mouth" />
          )}

          {/* paper hat */}
          <g
            style={{
              transform: `rotate(${frame === 1 ? -3.2 : -1.6}deg)`,
              transformOrigin: "100px 40px",
            }}
          >
            <path
              d="M58 42 L100 7 L142 42 L133 49 L100 38 L67 49 Z"
              className="blot-hat"
            />
            <path d="M100 7 L100 38" className="blot-hat-line" />
            <path d="M84 24h34M79 31h44" className="blot-hat-line" />
          </g>
        </g>

        {asleep && (
          <g aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <text
                key={index}
                x={142 + index * 12}
                y={54 - index * 13}
                className="zzz zzz--on"
                style={{ animationDelay: `${index * 0.7}s`, fontSize: 16 + index * 3 }}
              >
                z
              </text>
            ))}
          </g>
        )}

        <g key={pokeCount} className="thumbprint">
          <circle
            cx="100"
            cy="94"
            r="20"
            className={pokeCount > 0 ? "thumbprint thumbprint--on" : "thumbprint"}
            strokeDasharray="5 6"
          />
          <circle
            cx="100"
            cy="94"
            r="30"
            strokeDasharray="8 9"
            className={pokeCount > 0 ? "thumbprint thumbprint--on" : "thumbprint"}
            style={{ animationDelay: "60ms" }}
          />
          <circle
            cx="100"
            cy="94"
            r="41"
            strokeDasharray="4 10"
            className={pokeCount > 0 ? "thumbprint thumbprint--on" : "thumbprint"}
            style={{ animationDelay: "120ms" }}
          />
        </g>
      </svg>
    </button>
  );
}
