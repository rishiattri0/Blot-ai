export const APP_NAME = "Blot";

export const SESSION_COOKIE_NAME = "blot_session";

/** Thread limits. History is capped before it ever leaves the browser. */
export const CHAT = {
  maxTurns: 20,
  maxCharsPerMessage: 2000,
  maxUserMessagesPerWindow: 30,
  windowMs: 5 * 60 * 1000,
  maxTokens: 400,
  temperature: 0.75,
  requestTimeoutMs: 30_000,
} as const;

export const AUTH_RATE_LIMITS = {
  login: { limit: 8, windowMs: 10 * 60 * 1000 },
  signup: { limit: 5, windowMs: 60 * 60 * 1000 },
} as const;

export const DISCLAIMER =
  "Blot is a supportive ink creature, not a therapist, doctor, or crisis service. Nothing here is a diagnosis or medical advice.";

export const PRIVACY_LINE =
  "Your words live in this tab only. Close it, refresh it, or burn it — they are gone.";

export interface Helpline {
  region: string;
  name: string;
  action: string;
  href: string;
  note?: string;
  external?: boolean;
}

/**
 * Configurable crisis contacts. Deliberately international-first: the app is
 * usable anywhere, so the "anywhere" route is always shown alongside regionals.
 * Add or reorder here — the crisis card and the model prompt both read this.
 */
export const HELPLINES: Helpline[] = [
  {
    region: "Anywhere",
    name: "Find a helpline",
    action: "findahelpline.com",
    href: "https://findahelpline.com",
    note: "Verified crisis lines in 130+ countries.",
    external: true,
  },
  {
    region: "US & Canada",
    name: "Suicide & Crisis Lifeline",
    action: "Call or text 988",
    href: "tel:988",
  },
  {
    region: "UK & Ireland",
    name: "Samaritans",
    action: "Call 116 123",
    href: "tel:116123",
    note: "Free, 24 hours.",
  },
  {
    region: "Australia",
    name: "Lifeline",
    action: "Call 13 11 14",
    href: "tel:131114",
  },
  {
    region: "India",
    name: "Tele-MANAS",
    action: "Call 14416",
    href: "tel:14416",
  },
  {
    region: "Europe",
    name: "Emergency services",
    action: "Call 112",
    href: "tel:112",
    note: "For immediate danger. Ask for the crisis line.",
  },
];

export const CRISIS_INTRO =
  "This sounds bigger than a blob can hold, and I'm glad you said it here.";
