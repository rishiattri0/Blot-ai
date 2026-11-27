import Link from "next/link";
import BlotMark from "@/components/blot/BlotMark";
import { DISCLAIMER } from "@/lib/constants";

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t-2 border-[color:var(--ink)] py-8">
      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <p className="wordmark">
            <BlotMark />
            <span>Blot</span>
          </p>
          <p className="mt-2 max-w-[30ch] text-[0.8125rem] leading-relaxed text-[color:var(--grey)]">
            {DISCLAIMER}
          </p>
        </div>

        <nav aria-label="Footer" className="grid content-start gap-2">
          <Link href="/chat" className="mono underline-offset-4 hover:underline">
            the room
          </Link>
          <Link href="/privacy" className="mono underline-offset-4 hover:underline">
            privacy note
          </Link>
          <Link href="/dashboard" className="mono underline-offset-4 hover:underline">
            your file
          </Link>
          <Link href="/signup" className="mono underline-offset-4 hover:underline">
            make an account
          </Link>
        </nav>

        <div>
          <p className="kicker">if today is an emergency</p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-[color:var(--grey)]">
            Call your local emergency number. For a crisis line anywhere in the world,{" "}
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-2 underline-offset-4"
            >
              findahelpline.com
            </a>
            .
          </p>
        </div>
      </div>

      <div className="mono mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[color:var(--rule)] pt-3 text-[color:var(--grey-2)]">
        <span>made of ink, paper and one very small creature</span>
        <span>no cookies except the one that keeps you signed in</span>
      </div>
    </footer>
  );
}
