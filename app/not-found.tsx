import Link from "next/link";
import PaperHatBlot from "@/components/blot/PaperHatBlot";
import BlotMark from "@/components/blot/BlotMark";

export default function NotFound() {
  return (
    <main className="paper-grid grid min-h-dvh place-items-center p-5">
      <div className="w-full max-w-xl">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" className="wordmark" aria-label="Blot home">
            <BlotMark />
            <span>Blot</span>
          </Link>
          <span className="mono text-[color:var(--grey-2)]">error 404</span>
        </header>

        <div className="sheet crop p-5 sm:p-7">
          <PaperHatBlot className="mx-auto h-48 w-auto sm:h-60" />
          <p className="kicker mt-2 text-center">a small administrative mishap</p>
          <h1 className="display mt-2 text-center text-[clamp(2.4rem,8vw,3.8rem)]">
            This page fell
            <br />
            behind the desk.
          </h1>
          <p className="mx-auto mt-3 max-w-[34ch] text-center text-[0.9375rem] leading-relaxed text-[color:var(--grey)]">
            Blot looked. Blot found dust, a paperclip, and no page. Nothing you typed was
            involved.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/" className="btn btn--ink">
              back to the paper
            </Link>
            <Link href="/chat" className="btn">
              open the room
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
