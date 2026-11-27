"use client";

import { useEffect, useState } from "react";

export function useIdle(timeoutMs: number, paused = false): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (paused) {
      setIdle(false);
      return;
    }

    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      setIdle(false);
      timer = window.setTimeout(() => setIdle(true), timeoutMs);
    };

    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((event) => window.addEventListener(event, arm, { passive: true }));
    arm();

    return () => {
      window.clearTimeout(timer);
      events.forEach((event) => window.removeEventListener(event, arm));
    };
  }, [timeoutMs, paused]);

  return idle;
}
