export type BreathingPatternId = "box" | "478";

export interface BreathPhase {
  key: "inhale" | "hold" | "exhale" | "hold-out";
  label: string;
  seconds: number;
}

export interface BreathPattern {
  id: BreathingPatternId;
  name: string;
  short: string;
  description: string;
  phases: BreathPhase[];
}

export const BREATH_PATTERNS: Record<BreathingPatternId, BreathPattern> = {
  box: {
    id: "box",
    name: "Box breathing",
    short: "4 · 4 · 4 · 4",
    description: "Four counts in, four held, four out, four held. Good for a racing head.",
    phases: [
      { key: "inhale", label: "Breathe in", seconds: 4 },
      { key: "hold", label: "Hold", seconds: 4 },
      { key: "exhale", label: "Breathe out", seconds: 4 },
      { key: "hold-out", label: "Hold", seconds: 4 },
    ],
  },
  "478": {
    id: "478",
    name: "4 · 7 · 8",
    short: "4 · 7 · 8",
    description: "In for four, hold for seven, out for eight. Slower, heavier, sleepier.",
    phases: [
      { key: "inhale", label: "Breathe in", seconds: 4 },
      { key: "hold", label: "Hold", seconds: 7 },
      { key: "exhale", label: "Breathe out", seconds: 8 },
      { key: "hold-out", label: "", seconds: 0 },
    ],
  },
};

export interface BreathState {
  phase: BreathPhase;
  /** Whole seconds left in the current phase, 1..N. */
  remaining: number;
  /** 0..1 progress through the current phase. */
  progress: number;
  /** 0..1 expansion: 0 fully exhaled, 1 fully inhaled. */
  openness: number;
  cycleCount: number;
}

export function getBreathState(
  patternId: BreathingPatternId,
  elapsedMs: number
): BreathState {
  const phases = BREATH_PATTERNS[patternId].phases.filter((phase) => phase.seconds > 0);
  const cycleSeconds = phases.reduce((total, phase) => total + phase.seconds, 0);
  const total = Math.max(0, elapsedMs) / 1000;
  const cycleCount = Math.floor(total / cycleSeconds);
  let within = total % cycleSeconds;
  let index = 0;

  while (index < phases.length - 1 && within >= phases[index].seconds) {
    within -= phases[index].seconds;
    index += 1;
  }

  const phase = phases[index];
  const progress = Math.min(1, within / phase.seconds);
  const remaining = Math.max(1, Math.ceil(phase.seconds - within));

  const inhaleEnd = phases[0].seconds;
  const holdEnd = inhaleEnd + (phases[1]?.key === "hold" ? phases[1].seconds : 0);
  const exhaleEnd =
    holdEnd +
    (phases.find((item) => item.key === "exhale")?.seconds ?? 0);

  let openness = 0;
  if (total % cycleSeconds <= inhaleEnd) {
    openness = progress;
  } else if (total % cycleSeconds <= holdEnd) {
    openness = 1;
  } else if (total % cycleSeconds <= exhaleEnd) {
    const exhale = phases.find((item) => item.key === "exhale");
    openness = 1 - progress * (exhale ? 1 : 0);
  } else {
    openness = 0;
  }

  return { phase, remaining, progress, openness, cycleCount };
}
