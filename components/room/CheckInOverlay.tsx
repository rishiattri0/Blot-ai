"use client";

import { useState } from "react";
import Overlay from "./Overlay";
import SquiggleSlider from "./SquiggleSlider";
import { checkInLabel, useRoom } from "@/store/useRoom";

export default function CheckInOverlay() {
  const closeOverlay = useRoom((state) => state.closeOverlay);
  const saveCheckIn = useRoom((state) => state.saveCheckIn);
  const existing = useRoom((state) => state.checkIn);
  const [value, setValue] = useState(existing?.value ?? 50);

  return (
    <Overlay title="How's the paper today?" eyebrow="check-in" onClose={closeOverlay}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-2xl font-black leading-none">{checkInLabel(value)}</p>
        <p className="mono text-[color:var(--grey)]" aria-hidden="true">
          {value}/100
        </p>
      </div>

      <div className="mt-3">
        <SquiggleSlider value={value} onChange={setValue} />
      </div>

      <p className="mt-2 max-w-[30rem] text-[0.875rem] leading-relaxed text-[color:var(--grey)]">
        No emoji, no score to chase, no streak to lose. Drag the ink and pick the word
        that fits closest.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-[color:var(--rule)] pt-3">
        <p className="mono text-[color:var(--grey-2)]">
          kept in this tab only · refreshing forgets it
        </p>
        <button type="button" className="btn btn--ink" onClick={() => saveCheckIn(value)}>
          ink it in
        </button>
      </div>
    </Overlay>
  );
}
