import type { Metadata } from "next";
import Link from "next/link";
import BlotMark from "@/components/blot/BlotMark";
import { DISCLAIMER, HELPLINES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy note — Blot",
  description:
    "What Blot stores (very little), what it never stores (your conversation), and where the words go when a reply is written.",
};

const sections = [
  {
    id: "account",
    title: "What the account stores",
    body: [
      "A name, an email address, a bcrypt password hash, and two timestamps. That is the entire account row.",
      "A session token is kept in one httpOnly cookie, valid for seven days. It is not readable by JavaScript and is not used for advertising or analytics.",
      "There is no phone number, birthday, diagnosis, insurance field, emergency contact, or wellness profile.",
    ],
  },
  {
    id: "room",
    title: "What the room stores",
    body: [
      "Messages exist only as React state in the open tab. They are not written to Postgres, not written to localStorage, and not mirrored to a cache. Refreshing the page or closing the tab discards them.",
      "The mood check-in is also tab-only. It does not create a history, a streak, or a chart.",
      "Theme (paper or ink) and the sound on/off preference are stored in this browser's localStorage. Those are appearance settings, not conversation content, and they never leave the browser.",
      "The rate limiter keeps a counter per account in server memory for five minutes. It contains no message text.",
    ],
  },
  {
    id: "model",
    title: "The one request that leaves the browser",
    body: [
      "When you send a message, the last up-to-20 messages are sent to Groq's chat completions API so a reply can be written. The request includes Blot's system prompt, which describes its voice and safety rules.",
      "Blot's server does not log the request or the reply. Groq processes the request under its own terms and retention policy; this app cannot promise what a third-party processor does.",
      "No message text is sent anywhere else. There are no analytics scripts, no session recorders, no ad pixels, and no error-reporting SDKs on any page.",
    ],
  },
  {
    id: "logs",
    title: "Server logs",
    body: [
      "Errors are logged with an error name and, when present, a database or provider status code. User text, email addresses, passwords and message content are never logged.",
      "Hosting providers may keep standard request metadata such as IP address, path and timestamp. That is infrastructure-level logging, not conversation content.",
    ],
  },
  {
    id: "deleting",
    title: "Deleting things",
    body: [
      "Burn this conversation, inside the room, dissolves the thread and clears it from the tab immediately. There is nothing else to delete.",
      "Delete the account, under Your file, removes the account row, the password hash, and every session for that account. Conversations were never part of it.",
      "If this deployment's database was created by an older version of the app, it may still contain empty legacy chat tables. They are not read or written by this code and can be dropped by whoever operates the database.",
    ],
  },
  {
    id: "safety",
    title: "Safety limits",
    body: [
      "Blot is not a crisis service and cannot contact anyone for you. Certain phrases trigger a local support card before any model request is made, but detection is imperfect in both directions.",
      "If you are in immediate danger, call your local emergency number. For a crisis line anywhere in the world, findahelpline.com maintains a verified directory.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="paper-grid min-h-dvh">
      <div className="site-shell py-6">
        <header className="masthead">
          <Link href="/" className="wordmark" aria-label="Blot home">
            <BlotMark />
            <span>Blot</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/chat" className="btn btn--small btn--bare">
              the room
            </Link>
            <Link href="/" className="btn btn--small">
              back to the paper
            </Link>
          </div>
        </header>

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)]">
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <p className="kicker">privacy note · nov 2026</p>
            <h1 className="display mt-2 text-[clamp(2.6rem,7vw,4.4rem)]">
              We do not
              <br />
              keep your
              <br />
              chats.
            </h1>
            <p className="lead mt-4">
              The short version is the whole version: there is no conversation storage to
              leak, sell, subpoena, or train on.
            </p>
            <nav aria-label="On this page" className="mt-6 border-t-2 border-[color:var(--ink)]">
              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-baseline gap-3 border-b border-dashed border-[color:var(--rule)] py-2 hover:bg-[color:var(--paper-2)]"
                >
                  <span className="mono text-[color:var(--grey-2)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[0.875rem] font-medium">{section.title}</span>
                </a>
              ))}
            </nav>
          </aside>

          <div className="min-w-0">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-6 border-t-2 border-[color:var(--ink)] py-6 first:border-t-0 first:pt-0"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-2xl font-black leading-tight">{section.title}</h2>
                  <span className="mono text-[color:var(--grey-2)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                {section.body.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 32)}
                    className="mt-3 max-w-[62ch] text-[0.9375rem] leading-relaxed text-[color:var(--grey)]"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            <section className="border-t-2 border-[color:var(--ink)] py-6">
              <h2 className="text-2xl font-black leading-tight">Who to call instead</h2>
              <ul className="mt-3 border-2 border-[color:var(--ink)]">
                {HELPLINES.map((line) => (
                  <li
                    key={`${line.region}-${line.name}`}
                    className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-[color:var(--rule)] px-3 py-2 last:border-b-0"
                  >
                    <span className="mono text-[color:var(--grey)]">{line.region}</span>
                    <span className="text-[0.875rem] font-medium">{line.name}</span>
                    <a href={line.href} className="mono underline underline-offset-4">
                      {line.action}
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <p className="mono border-t-2 border-[color:var(--ink)] pt-4 leading-relaxed text-[color:var(--grey)]">
              {DISCLAIMER}
            </p>
          </div>
        </div>

        <footer className="mono flex flex-wrap justify-between gap-2 border-t-2 border-[color:var(--ink)] pt-3 text-[color:var(--grey-2)]">
          <span>no analytics · no chat table · no transcript</span>
          <Link href="/chat" className="underline underline-offset-4">
            open the room
          </Link>
        </footer>
      </div>
    </main>
  );
}
