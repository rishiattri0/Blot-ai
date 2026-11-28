"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRoom } from "@/store/useRoom";
import Composer from "./Composer";

export default function Receipt({ userName }: { userName: string }) {
  const messages = useRoom((state) => state.messages);
  const isWaiting = useRoom((state) => state.isWaiting);
  const isStreaming = useRoom((state) => state.isStreaming);
  const error = useRoom((state) => state.error);
  const crisis = useRoom((state) => state.crisis);
  const fallbackNotice = useRoom((state) => state.fallbackNotice);
  const openOverlay = useRoom((state) => state.openOverlay);

  const threadRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  const latestAssistant = useMemo(
    () => [...messages].reverse().find((message) => message.role === "assistant"),
    [messages]
  );

  useEffect(() => {
    const node = threadRef.current;
    if (!node || !stick.current) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, isWaiting]);

  const live = isWaiting
    ? "Blot is thinking."
    : latestAssistant && !latestAssistant.streaming && latestAssistant.content
      ? `Blot says: ${latestAssistant.content}`
      : "";

  return (
    <section className="receipt" aria-label="Conversation receipt">
      <div className="receipt-head">
        <span className="mono">this session</span>
        <button
          type="button"
          className="chip"
          onClick={() => openOverlay("burn")}
          disabled={messages.length === 0}
          title="Delete this conversation from the tab"
        >
          burn it
        </button>
      </div>

      <div
        ref={threadRef}
        role="log"
        aria-live="off"
        aria-label="Messages"
        className="receipt-thread"
        onScroll={(event) => {
          const node = event.currentTarget;
          stick.current =
            node.scrollHeight - node.scrollTop - node.clientHeight < 120;
        }}
      >
        {messages.length === 0 && (
          <div className="flex min-h-[12rem] flex-col justify-center gap-2 px-1 py-8">
            <p className="hand text-[1.6rem] leading-tight">
              The paper is blank. That&apos;s allowed.
            </p>
            <p className="max-w-[30rem] text-[0.9375rem] leading-relaxed text-[color:var(--grey)]">
              Hello {userName}. Say the thing you&apos;ve been carrying around.
              Nothing here is saved.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <article
            key={message.id}
            className={`receipt-line ${
              message.role === "user" ? "receipt-line--you" : ""
            }`}
          >
            <p className="receipt-who">
              {message.role === "user" ? "you" : "blot"}
            </p>
            <p className="receipt-body">
              {message.content}
              {message.streaming && <span className="caret" aria-hidden="true" />}
            </p>
          </article>
        ))}

        {isWaiting && (
          <div className="receipt-line" aria-hidden="true">
            <p className="receipt-who">blot</p>
            <p className="receipt-body flex items-center gap-1.5 text-[color:var(--grey-2)]">
              <span className="block size-1.5 animate-pulse bg-[color:var(--ink)]" />
              <span
                className="block size-1.5 animate-pulse bg-[color:var(--ink)]"
                style={{ animationDelay: "140ms" }}
              />
              <span
                className="block size-1.5 animate-pulse bg-[color:var(--ink)]"
                style={{ animationDelay: "280ms" }}
              />
            </p>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {live}
      </p>

      {crisis && (
        <div className="flex items-center justify-between gap-2 border-t-2 border-dashed border-[color:var(--ink)] bg-[color:var(--paper-2)] px-3 py-2">
          <p className="mono leading-relaxed">support is still on the table.</p>
          <button
            type="button"
            className="btn btn--small btn--bare"
            onClick={() => openOverlay("crisis")}
          >
            open it
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="notice notice--alert mx-3 my-2">
          {error}
        </p>
      )}

      {fallbackNotice && !isStreaming && (
        <p className="mono px-3 pt-2 text-[color:var(--grey-2)]">
          blot is running on its fallback voice right now.
        </p>
      )}

      <Composer />
    </section>
  );
}
