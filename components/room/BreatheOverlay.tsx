"use client";

import { useEffect, useState } from "react";
import Overlay from "./Overlay";
import ContourBlot from "@/components/blot/ContourBlot";
import { BREATH_PATTERNS, getBreathState, type BreathingPatternId } from "@/lib/breathing";
import { useRoom } from "@/store/useRoom";

export default function BreatheOverlay() {
  const closeOverlay = useRoom((state) => state.closeOverlay);
  const [patternId, setPatternId] = useState<BreathingPatternId>("box");
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 100), 100);
    return () => window.clearInterval(timer);
  }, [running]);

  const pattern = BREATH_PATTERNS[patternId];
  const state = getBreathState(patternId, elapsed);

  const choose = (next: BreathingPatternId) => {
    setPatternId(next);
    setElapsed(0);
    setRunning(true);
  };

  return (
    <Overlay title="Breathe with the blob" eyebrow="contour mode" onClose={closeOverlay}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Breathing pattern">
        {(Object.keys(BREATH_PATTERNS) as BreathingPatternId[]).map((id) => (
          <button
            key={id}
            type="button"
            className="btn btn--small"
            aria-pressed={patternId === id}
            style={
              patternId === id
                ? { background: "var(--ink)", color: "var(--paper)" }
                : undefined
            }
            onClick={() => choose(id)}
          >
            {BREATH_PATTERNS[id].short}
          </button>
        ))}
      </div>

      <p className="mt-3 max-w-[30rem] text-[0.875rem] leading-relaxed text-[color:var(--grey)]">
        {pattern.description}
      </p>

      <div className="mt-2 flex flex-col items-center">
        <ContourBlot openness={state.openness} className="h-44 w-52" />
        <p className="counter mt-1" aria-hidden="true">
          {String(state.remaining).padStart(2, "0")}
        </p>
        <p className="phase-label" aria-live="polite">
          {state.phase.label || "Rest"} · {state.phase.seconds}s
        </p>
        <p className="sr-only" aria-live="polite">
          {state.phase.label || "Rest"} for {state.phase.seconds} seconds
        </p>
      </div>

      <div className="mt-2 h-0.5 w-full bg-[color:var(--rule)]">
        <div
          className="h-full bg-[color:var(--ink)]"
          style={{ width: `${Math.round(state.progress * 100)}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="mono text-[color:var(--grey)]">
          {state.cycleCount} {state.cycleCount === 1 ? "round" : "rounds"} · stop if you
          feel dizzy
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn--small"
            onClick={() => setRunning((value) => !value)}
            aria-pressed={!running}
          >
            {running ? "pause" : "continue"}
          </button>
          <button
            type="button"
            className="btn btn--small btn--bare"
            onClick={() => {
              setElapsed(0);
              setRunning(true);
            }}
          >
            restart
          </button>
        </div>
      </div>
    </Overlay>
  );
}
