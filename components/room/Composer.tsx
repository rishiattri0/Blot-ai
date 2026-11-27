"use client";

import { useEffect, useRef } from "react";
import { useRoom } from "@/store/useRoom";
import { CHAT } from "@/lib/constants";

const QUICK = [
  { label: "anxious", text: "I'm anxious and I can't settle." },
  { label: "overwhelmed", text: "I'm overwhelmed and I don't know where to start." },
  { label: "lonely", text: "I'm lonely tonight." },
  { label: "just venting", text: "I just need to vent. No advice, just listen." },
];

export default function Composer() {
  const draft = useRoom((state) => state.draft);
  const setDraft = useRoom((state) => state.setDraft);
  const send = useRoom((state) => state.send);
  const noteTyping = useRoom((state) => state.noteTyping);
  const setMood = useRoom((state) => state.setMood);
  const isStreaming = useRoom((state) => state.isStreaming);
  const hasMessages = useRoom((state) => state.messages.length > 0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 132)}px`;
  }, [draft]);

  const submit = () => {
    if (!draft.trim() || isStreaming) return;
    void send(draft);
    textareaRef.current?.focus();
  };

  const canSend = draft.trim().length > 0 && !isStreaming;

  return (
    <div className="composer-wrap">
      {!hasMessages && (
        <div
          role="group"
          aria-label="Quick ways to start"
          className="flex gap-1.5 overflow-x-auto border-t border-[color:var(--rule)] px-3 py-2"
        >
          {QUICK.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={isStreaming}
              onClick={() => void send(item.text)}
              className="chip"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor="blot-message" className="sr-only">
          Say something to Blot
        </label>
        <textarea
          id="blot-message"
          ref={textareaRef}
          value={draft}
          rows={1}
          maxLength={CHAT.maxCharsPerMessage}
          placeholder="Say the unsayable. Or just 'hi'."
          onChange={(event) => {
            setDraft(event.target.value);
            noteTyping();
          }}
          onFocus={noteTyping}
          onBlur={() => {
            if (useRoom.getState().mood === "listening") setMood("idle");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
        />
        <button
          type="submit"
          disabled={!canSend}
          className="btn btn--ink btn--small"
          aria-label="Send to Blot"
        >
          send
          <span aria-hidden="true">→</span>
        </button>
      </form>

      <p className="mono flex flex-wrap items-center justify-between gap-1 border-t border-[color:var(--rule)] px-3 py-1.5 text-[0.5625rem] text-[color:var(--grey-2)]">
        <span>enter sends · shift+enter breaks a line</span>
        <span>no transcript is written</span>
      </p>
    </div>
  );
}
