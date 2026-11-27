"use client";

import Overlay from "./Overlay";
import { HELPLINES } from "@/lib/constants";
import { useRoom } from "@/store/useRoom";

export default function CrisisCard() {
  const dismissCrisis = useRoom((state) => state.dismissCrisis);

  return (
    <Overlay
      title="This is bigger than a blob."
      eyebrow="you deserve a person"
      onClose={dismissCrisis}
    >
      <p className="text-[0.9375rem] leading-relaxed">
        What you said deserves someone who can actually be there. If you are in
        immediate danger, call your local emergency number now — 112 in much of Europe,
        911 in the US, 999 in the UK.
      </p>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-[color:var(--grey)]">
        Otherwise, pick whichever of these is closest to you. They are free, used to
        this kind of conversation, and available now.
      </p>

      <ul className="mt-4 border-2 border-[color:var(--ink)]">
        {HELPLINES.map((line) => (
          <li
            key={`${line.region}-${line.name}`}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[color:var(--rule)] px-3 py-2.5 last:border-b-0"
          >
            <div>
              <p className="mono text-[color:var(--grey)]">{line.region}</p>
              <p className="text-[0.9375rem] font-bold leading-tight">{line.name}</p>
              {line.note && (
                <p className="mt-0.5 text-[0.75rem] text-[color:var(--grey)]">
                  {line.note}
                </p>
              )}
            </div>
            <a
              href={line.href}
              className="btn btn--small btn--bare"
              {...(line.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {line.action}
              {line.external ? " ↗" : ""}
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn--ink" onClick={dismissCrisis}>
          I&apos;m with someone now
        </button>
        <button type="button" className="btn btn--bare" onClick={dismissCrisis}>
          stay with Blot
        </button>
      </div>

      <p className="mono mt-4 leading-relaxed text-[color:var(--grey-2)]">
        Blot will stay still and quiet. Nothing you typed has been saved. This card is
        support, not therapy.
      </p>
    </Overlay>
  );
}
