"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Blot from "@/components/blot/Blot";
import BlotMark from "@/components/blot/BlotMark";
import Receipt from "./Receipt";
import BreatheOverlay from "./BreatheOverlay";
import CheckInOverlay from "./CheckInOverlay";
import CrisisCard from "./CrisisCard";
import BurnOverlay from "./BurnOverlay";
import SettingsDialog from "@/components/account/SettingsDialog";
import { useRoom } from "@/store/useRoom";
import { useIdle } from "@/lib/use-idle";
import { MOOD_COPY, type BlotMood } from "@/lib/blot/moods";
import { playSqueak } from "@/lib/sound";

export default function Room({ user }: { user: { name: string; email: string } }) {
  const hydrate = useRoom((state) => state.hydrate);
  const mood = useRoom((state) => state.mood);
  const setMood = useRoom((state) => state.setMood);
  const overlay = useRoom((state) => state.overlay);
  const openOverlay = useRoom((state) => state.openOverlay);
  const isStreaming = useRoom((state) => state.isStreaming);
  const isWaiting = useRoom((state) => state.isWaiting);
  const soundsOn = useRoom((state) => state.soundsOn);
  const checkIn = useRoom((state) => state.checkIn);
  const pokeTimer = useRef<number | null>(null);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(
    () => () => {
      if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    },
    []
  );

  const idle = useIdle(60_000, Boolean(overlay) || isStreaming || isWaiting);
  const displayMood: BlotMood = idle && mood === "idle" ? "sleeping" : mood;

  const poke = () => {
    playSqueak(soundsOn);
    setMood("poked");
    if (pokeTimer.current) window.clearTimeout(pokeTimer.current);
    pokeTimer.current = window.setTimeout(() => {
      if (useRoom.getState().mood === "poked") setMood("idle");
    }, 1400);
  };

  return (
    <div className="room paper-grid">
      <header className="masthead px-4 md:px-6">
        <Link href="/" className="wordmark" aria-label="Blot home">
          <BlotMark className="shrink-0" />
          <span>Blot</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <p className="mono hidden items-center gap-2 sm:flex" aria-live="polite">
            <span
              className="block size-2 animate-pulse bg-[color:var(--ink)]"
              aria-hidden="true"
            />
            {MOOD_COPY[displayMood].label}
          </p>
          <Link href="/dashboard" className="btn btn--small btn--bare">
            your file
          </Link>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => openOverlay("settings")}
          >
            settings
          </button>
        </div>
      </header>

      <main className="room-grid">
        <section className="stage" aria-label="Blot, the ink creature">
          <Blot
            mood={displayMood}
            onPoke={poke}
            className="relative z-[1] h-[clamp(112px,21dvh,260px)] aspect-square lg:h-[min(46vh,380px)]"
          />

          <div className="stage-caption">
            <div className="min-w-0">
              <p className="mono font-bold">
                <span className="sr-only">Blot is </span>
                {MOOD_COPY[displayMood].label}
              </p>
              <p className="kicker mt-0.5 truncate">{MOOD_COPY[displayMood].line}</p>
            </div>
            <div className="controls-row shrink-0">
              <button
                type="button"
                className="chip"
                onClick={() => openOverlay("breathe")}
              >
                breathe
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => openOverlay("checkin")}
              >
                check in
              </button>
            </div>
          </div>

          <p className="mono relative z-[1] mt-1.5 text-center text-[color:var(--grey-2)]">
            {checkIn
              ? `today's ink: ${checkIn.label} · ${checkIn.value}/100 · tab only`
              : "poke the blob. it squeaks."}
          </p>
        </section>

        <Receipt userName={user.name} />
      </main>

      {overlay === "breathe" && <BreatheOverlay />}
      {overlay === "checkin" && <CheckInOverlay />}
      {overlay === "settings" && <SettingsDialog user={user} />}
      {overlay === "crisis" && <CrisisCard />}
      {overlay === "burn" && <BurnOverlay />}
    </div>
  );
}
