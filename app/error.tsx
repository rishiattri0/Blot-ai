"use client";

import Link from "next/link";
import BlotMark from "@/components/blot/BlotMark";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="paper-grid grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-lg">
        <header className="mb-6 flex items-center justify-between">
          <span className="wordmark">
            <BlotMark />
            <span>Blot</span>
          </span>
          <span className="mono text-[color:var(--grey-2)]">a small catastrophe</span>
        </header>

        <div className="sheet crop p-6">
          <p className="kicker">something tore</p>
          <h1 className="display mt-2 text-[clamp(2.4rem,8vw,3.6rem)]">
            Blot spilled
            <br />
            the ink.
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-[color:var(--grey)]">
            Something broke on our side. Your conversation was never written down, so
            there is nothing lost — only this page to reload.
          </p>
          {error.digest && (
            <p className="mono mt-3 break-all text-[color:var(--grey-2)]">
              reference: {error.digest}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn btn--ink" onClick={reset}>
              try again
            </button>
            <Link href="/" className="btn">
              back to the paper
            </Link>
          </div>
        </div>

        <p className="mono mt-4 text-[color:var(--grey-2)]">
          if it keeps tearing, the deployment needs a look
        </p>
      </div>
    </main>
  );
}
