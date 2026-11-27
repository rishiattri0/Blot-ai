"use client";

import { useEffect, useId, useRef } from "react";

interface OverlayProps {
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: React.ReactNode;
  tone?: "paper" | "burn";
}

export default function Overlay({
  title,
  eyebrow,
  onClose,
  children,
  tone = "paper",
}: OverlayProps) {
  const id = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div
      className={`overlay ${tone === "burn" ? "overlay--burn" : ""}`}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-eyebrow`}
        className="overlay-card"
      >
        <div className="flex items-start justify-between gap-4 border-b-2 border-[color:var(--ink)] pb-2">
          <div>
            <p id={`${id}-eyebrow`} className="kicker">
              {eyebrow}
            </p>
            <h2 id={`${id}-title`} className="mt-1 text-xl font-black leading-tight">
              {title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="icon-btn shrink-0"
          >
            ×
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}
