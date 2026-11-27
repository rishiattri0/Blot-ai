"use client";

import { useEffect, useRef, useState } from "react";
import Overlay from "./Overlay";
import { playCrackle } from "@/lib/sound";
import { useRoom } from "@/store/useRoom";

type Stage = "ask" | "burning" | "done";

export default function BurnOverlay() {
  const closeOverlay = useRoom((state) => state.closeOverlay);
  const burnConversation = useRoom((state) => state.burnConversation);
  const soundsOn = useRoom((state) => state.soundsOn);
  const count = useRoom((state) => state.messages.length);
  const [stage, setStage] = useState<Stage>("ask");
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      document.querySelector(".receipt")?.classList.remove("burning");
    },
    []
  );

  const burn = () => {
    setStage("burning");
    playCrackle(soundsOn);

    const receipt = document.querySelector<HTMLElement>(".receipt");
    receipt?.classList.add("burning");

    timers.current.push(
      window.setTimeout(() => {
        burnConversation();
        receipt?.classList.remove("burning");
        setStage("done");
      }, 1150)
    );
    timers.current.push(
      window.setTimeout(() => closeOverlay(), 2900)
    );
  };

  if (stage === "burning") {
    return (
      <Overlay title="Burning." eyebrow="nothing is being copied" onClose={() => {}} tone="burn">
        <div className="flex flex-col items-center gap-4 py-10">
          <div className="relative h-24 w-40 border-2 border-[color:var(--ink)]">
            <div className="burn-layer absolute inset-0 bg-[color:var(--ink)]" />
          </div>
          <p className="mono" role="status" aria-live="polite">
            …and the ink goes with it
          </p>
        </div>
      </Overlay>
    );
  }

  if (stage === "done") {
    return (
      <Overlay title="Nothing kept." eyebrow="0 lines" onClose={closeOverlay}>
        <div className="py-8 text-center">
          <p className="hand text-3xl">Gone.</p>
          <p className="mono mt-3 text-[color:var(--grey)]">
            0 messages · 0 transcripts · 0 copies
          </p>
        </div>
      </Overlay>
    );
  }

  return (
    <Overlay title="Burn this conversation?" eyebrow="point of no return" onClose={closeOverlay}>
      <p className="text-[0.9375rem] leading-relaxed">
        Every line goes — {count} of them. There is no copy in a database, no copy in
        local storage, and no undo. That is the point.
      </p>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-[color:var(--grey)]">
        If you want to keep any of it, copy it somewhere else first. Blot will not be
        offended.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn btn--danger" onClick={burn}>
          burn it
        </button>
        <button type="button" className="btn" onClick={closeOverlay}>
          keep it
        </button>
      </div>
      <p className="mono mt-4 text-[color:var(--grey-2)]">
        sound: {soundsOn ? "on (it will crackle)" : "muted"}
      </p>
    </Overlay>
  );
}
