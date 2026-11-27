import Link from "next/link";
import BlotMark from "@/components/blot/BlotMark";

export default function SiteHeader() {
  return (
    <header className="masthead">
      <Link href="/" className="wordmark" aria-label="Blot home">
        <BlotMark className="shrink-0" />
        <span>Blot</span>
      </Link>

      <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
        <a href="#how" className="mono text-[color:var(--grey)] hover:text-[color:var(--ink)]">
          how it works
        </a>
        <a href="#is" className="mono text-[color:var(--grey)] hover:text-[color:var(--ink)]">
          is / is not
        </a>
        <a
          href="#privacy"
          className="mono text-[color:var(--grey)] hover:text-[color:var(--ink)]"
        >
          privacy
        </a>
        <a href="#faq" className="mono text-[color:var(--grey)] hover:text-[color:var(--ink)]">
          faq
        </a>
      </nav>

      <div className="flex items-center gap-2">
        <Link href="/login" className="btn btn--small btn--bare">
          sign in
        </Link>
        <Link href="/chat" className="btn btn--small btn--ink">
          open a session
        </Link>
      </div>
    </header>
  );
}
