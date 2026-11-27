"use client";

import { create } from "zustand";
import { streamReply } from "@/lib/chat-client";
import { CHAT } from "@/lib/constants";
import { detectCrisis, detectHeavy, detectWin, CRISIS_REPLY } from "@/lib/safety";
import { MOOD_COPY, type BlotMood } from "@/lib/blot/moods";

export type RoomOverlay = "breathe" | "checkin" | "settings" | "crisis" | "burn" | null;
export type RoomTheme = "paper" | "ink";

export interface RoomMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: number;
  streaming?: boolean;
}

export interface CheckIn {
  value: number;
  label: string;
  at: number;
}

export function checkInLabel(value: number): string {
  if (value < 20) return "scraped together";
  if (value < 40) return "flat";
  if (value < 60) return "okay-ish";
  if (value < 80) return "steady";
  return "almost light";
}

interface RoomState {
  hydrated: boolean;
  theme: RoomTheme;
  soundsOn: boolean;

  messages: RoomMessage[];
  draft: string;
  isStreaming: boolean;
  isWaiting: boolean;
  error: string | null;

  mood: BlotMood;
  crisis: boolean;
  checkIn: CheckIn | null;
  overlay: RoomOverlay;
  fallbackNotice: boolean;

  hydrate: () => void;
  setTheme: (theme: RoomTheme) => void;
  setSounds: (on: boolean) => void;
  setDraft: (draft: string) => void;
  setMood: (mood: BlotMood) => void;
  noteTyping: () => void;
  send: (text: string) => Promise<void>;
  burnConversation: () => void;
  saveCheckIn: (value: number) => void;
  openOverlay: (overlay: Exclude<RoomOverlay, null>) => void;
  closeOverlay: () => void;
  dismissCrisis: () => void;
}

const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

let activeController: AbortController | null = null;

export const useRoom = create<RoomState>()((set, get) => ({
  hydrated: false,
  theme: "paper",
  soundsOn: true,

  messages: [],
  draft: "",
  isStreaming: false,
  isWaiting: false,
  error: null,

  mood: "idle",
  crisis: false,
  checkIn: null,
  overlay: null,
  fallbackNotice: false,

  hydrate: () => {
    if (get().hydrated) return;
    let theme: RoomTheme = "paper";
    let soundsOn = true;
    try {
      const storedTheme = window.localStorage.getItem("blot-theme");
      if (storedTheme === "ink" || storedTheme === "paper") theme = storedTheme;
      const storedSound = window.localStorage.getItem("blot-sound");
      if (storedSound === "off") soundsOn = false;
    } catch {
      /* storage can be blocked; defaults are fine */
    }
    document.documentElement.dataset.theme = theme;
    set({ theme, soundsOn, hydrated: true });
  },

  setTheme: (theme) => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("blot-theme", theme);
    } catch {
      /* ignore */
    }
    set({ theme });
  },

  setSounds: (soundsOn) => {
    try {
      window.localStorage.setItem("blot-sound", soundsOn ? "on" : "off");
    } catch {
      /* ignore */
    }
    set({ soundsOn });
  },

  setDraft: (draft) => set({ draft }),
  setMood: (mood) => set({ mood }),

  noteTyping: () => {
    const { isStreaming, isWaiting, mood } = get();
    if (isStreaming || isWaiting) return;
    if (mood !== "listening" && mood !== "sleeping") set({ mood: "listening" });
  },

  openOverlay: (overlay) => {
    if (overlay === "breathe") {
      set({ overlay, mood: "grounding" });
      return;
    }
    set({ overlay });
  },

  closeOverlay: () => {
    const previous = get().overlay;
    set({
      overlay: null,
      ...(previous === "breathe" ? { mood: get().crisis ? "grounding" : "idle" } : {}),
    });
  },

  dismissCrisis: () => set({ overlay: null, mood: "grounding" }),

  saveCheckIn: (value) => {
    const clamped = Math.min(100, Math.max(0, Math.round(value)));
    set({
      checkIn: { value: clamped, label: checkInLabel(clamped), at: Date.now() },
      overlay: null,
      mood: clamped < 40 ? "soft" : "idle",
    });
  },

  burnConversation: () => {
    activeController?.abort();
    activeController = null;
    set({
      messages: [],
      draft: "",
      error: null,
      isStreaming: false,
      isWaiting: false,
      crisis: false,
      checkIn: null,
      mood: "idle",
    });
  },

  send: async (raw) => {
    const text = raw.trim().slice(0, CHAT.maxCharsPerMessage);
    if (!text || get().isStreaming) return;

    const userMessage: RoomMessage = {
      id: createId("you"),
      role: "user",
      content: text,
      at: Date.now(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      draft: "",
      error: null,
      fallbackNotice: false,
    }));

    // Explicit crisis cues are answered locally, before any network call.
    if (detectCrisis(text)) {
      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: createId("blot"),
            role: "assistant",
            content: CRISIS_REPLY,
            at: Date.now(),
          },
        ],
        mood: "grounding",
        crisis: true,
        overlay: "crisis",
      }));
      return;
    }

    const assistantId = createId("blot");
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: assistantId,
          role: "assistant",
          content: "",
          at: Date.now(),
          streaming: true,
        },
      ],
      isStreaming: true,
      isWaiting: true,
      mood: "thinking",
    }));

    const history = get()
      .messages.filter((message) => !message.streaming && message.content.trim().length > 0)
      .slice(-CHAT.maxTurns)
      .map(({ role, content }) => ({ role, content }));

    const controller = new AbortController();
    activeController = controller;
    let modelCrisis = false;

    try {
      await streamReply(
        history,
        {
          onMeta: (meta) => {
            if (meta.fallback) set({ fallbackNotice: true });
          },
          onCrisis: () => {
            modelCrisis = true;
            set({ crisis: true, mood: "grounding", overlay: "crisis" });
          },
          onDelta: (chunk) => {
            if (get().isWaiting) set({ isWaiting: false, mood: "speaking" });
            set((state) => ({
              messages: state.messages.map((message) =>
                message.id === assistantId
                  ? { ...message, content: message.content + chunk }
                  : message
              ),
            }));
          },
        },
        controller.signal
      );

      set((state) => ({
        messages: state.messages.map((message) => {
          if (message.id !== assistantId) return message;
          const content =
            message.content.trim().length > 0
              ? message.content
              : modelCrisis
                ? CRISIS_REPLY
                : "I'm here. Say it again, a little slower?";
          return { ...message, content, streaming: false };
        }),
      }));

      if (modelCrisis || get().crisis) {
        set({ mood: "grounding" });
      } else {
        const nextMood: BlotMood = detectWin(text)
          ? "joyful"
          : detectHeavy(text)
            ? "soft"
            : "idle";
        set({ mood: nextMood });
        window.setTimeout(() => {
          if (get().mood === nextMood) {
            set({ mood: "idle", fallbackNotice: false });
          }
        }, 6500);
      }
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Blot lost the thread. Try once more.";
      set((state) => ({
        messages: state.messages.map((entry) =>
          entry.id === assistantId
            ? {
                ...entry,
                streaming: false,
                content:
                  entry.content.trim().length > 0
                    ? entry.content
                    : "My ink ran out for a second. Say that again?",
              }
            : entry
        ),
        error: message,
        mood: "soft",
      }));
    } finally {
      if (activeController === controller) activeController = null;
      set({ isStreaming: false, isWaiting: false });
    }
  },
}));

export { MOOD_COPY };
