export type BlotMood =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "soft"
  | "grounding"
  | "sleeping"
  | "joyful"
  | "poked";

export interface MoodCopy {
  label: string;
  line: string;
}

export const MOOD_COPY: Record<BlotMood, MoodCopy> = {
  idle: { label: "at rest", line: "Blinking at the ceiling." },
  listening: { label: "listening", line: "Ears you can't see are up." },
  thinking: { label: "thinking", line: "Chewing the thought, quietly." },
  speaking: { label: "talking", line: "Ink, moving." },
  soft: { label: "soft", line: "Sitting with it. Not fixing it." },
  grounding: { label: "still", line: "Right here. Not going anywhere." },
  sleeping: { label: "asleep", line: "Blot nodded off. Poke it." },
  joyful: { label: "pleased", line: "A small, inky win." },
  poked: { label: "oof", line: "That was Blot's eye." },
};
