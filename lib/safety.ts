import { CRISIS_INTRO } from "./constants";

/**
 * Conservative conversation cues, never a diagnosis or triage system.
 * Shared by the client (instant support card) and the server (safety bypass),
 * so a missed network call can never suppress the card.
 */
const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill|hurt|harm)(ing)? myself\b/i,
  /\bsuicid(e|al)\b/i,
  /\bend (my life|it all)\b/i,
  /\bi (want|wanna|'m going) to die\b/i,
  /\bwant to be dead\b/i,
  /\bdon'?t want to (be here|live|exist)\b/i,
  /\bno (reason|point) (in|to) (living|live|being here|go on)\b/i,
  /\bcan'?t go on\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\bself[- ]?harm\b/i,
  /\bcut(ting)? myself\b/i,
  /\boverdos(e|ed|ing)\b/i,
  /\bnot safe right now\b/i,
];

const WIN_PATTERNS: RegExp[] = [
  /\bi (passed|aced|nailed)\b/i,
  /\bgot (the|a) (job|offer|promotion|place)\b/i,
  /\bpromoted\b/i,
  /\bi won\b/i,
  /\bproud of myself\b/i,
  /\bgraduated\b/i,
  /\bfinally (did|finished|went|asked|told|started)\b/i,
  /\bgood news\b/i,
  /\b(asked|reached) (for|out for) help\b/i,
];

const HEAVY_PATTERNS: RegExp[] = [
  /\banxious|anxiety|panic/i,
  /\boverwhelm(ed|ing)?\b/i,
  /\blonely|alone\b/i,
  /\bhopeless|despair\b/i,
  /\bexhaust(ed|ing)|burnt out|burned out\b/i,
  /\bnumb|empty\b/i,
  /\bsad|crying|cried|heartbroken|grief\b/i,
  /\bstressed|stress\b/i,
];

export function detectCrisis(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

export function detectWin(text: string): boolean {
  return WIN_PATTERNS.some((pattern) => pattern.test(text));
}

export function detectHeavy(text: string): boolean {
  return HEAVY_PATTERNS.some((pattern) => pattern.test(text));
}

/** Local, model-free grounding reply. Shown before any network call resolves. */
export const CRISIS_REPLY = `${CRISIS_INTRO} I'm a small ink creature, so I can't keep you safe on my own — but a real person can, right now.

If you're in immediate danger, call your local emergency number (112 in much of Europe, 911 in the US, 999 in the UK).

If you can, reach one of these:
• US / Canada: call or text 988
• UK / Ireland: Samaritans, 116 123
• Australia: Lifeline, 13 11 14
• India: Tele-MANAS, 14416
• Anywhere else: findahelpline.com

I'll stay here, quiet, while you decide the next small thing. You don't have to explain it well.`;

export const SAFETY_MARKER = "[[SAFETY]]";
