import type { Metadata } from "next";
import Link from "next/link";
import Blot from "@/components/blot/Blot";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import TornEdge from "@/components/site/TornEdge";
import { DISCLAIMER } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Blot — a small ink creature who listens",
  description:
    "A tiny ink creature on a sheet of paper. It listens, blinks, and keeps nothing. No transcript, no mood scores, no memory. Burn the conversation when you're done.",
};

const steps = [
  {
    n: "01",
    title: "Say the thing",
    body:
      "The sentence you keep rewriting in your head. Half-formed is fine. Blot has no follow-up questionnaire and no streak to protect.",
  },
  {
    n: "02",
    title: "Blot blinks, then answers",
    body:
      "Two to four sentences. It reflects what it heard, asks at most one question, and never pretends to be a clinician.",
  },
  {
    n: "03",
    title: "Burn the receipt",
    body:
      "One tap and the whole thread dissolves into halftone. Nothing was stored before that either — the burn is a ritual, not a cleanup.",
  },
];

const isList = [
  "a place to put the sentence you cannot say out loud",
  "a small creature that blinks, squeaks and falls asleep",
  "session-only by default, with a burn button",
  "honest about being a blob",
];

const isNotList = [
  "a therapist, psychiatrist or crisis service",
  "a diagnosis, a treatment plan or medical advice",
  "a chatbot that remembers you between visits",
  "a dashboard of your feelings with scores and streaks",
];

const faqs = [
  {
    q: "Is this therapy?",
    a: "No. Blot is a listening toy with a language model inside. It can hold a conversation and reflect what you say, but it cannot assess risk, diagnose anything, or take responsibility for you. If you need care, a real clinician is the right call.",
  },
  {
    q: "What happens to what I type?",
    a: "It stays in this browser tab as React state — not in a database, not in local storage. To write a reply, the last few messages are sent to the model provider (Groq) for that one request. Blot does not store or log the text. Groq processes it under their own terms.",
  },
  {
    q: "Why does it look like a photocopied zine?",
    a: "Because a calm app does not have to look like a spa. Ink, paper, hard borders, a little misregistration. The creature boils at twelve frames per second, which is why it feels hand-drawn rather than rendered.",
  },
  {
    q: "What if I am in danger?",
    a: "Call your local emergency number first. For a crisis line, findahelpline.com lists verified services in over 130 countries. Inside Blot, certain phrases bring up a support card immediately, without waiting for the model.",
  },
  {
    q: "Do I need an account?",
    a: "Yes, one email and a password. It keeps the endpoint from being hammered and gives you a way to delete everything. The account stores a name, an email, a password hash and a session — never a conversation.",
  },
  {
    q: "Why is there no mood history?",
    a: "Because the check-in is for the next two minutes, not for a graph. It lives in the tab and disappears on refresh. If you want a record, keep one yourself; Blot is not going to build a profile of you.",
  },
];

export default function Home() {
  return (
    <main className="paper-grid min-h-dvh">
      <div className="site-shell">
        <SiteHeader />

        <section className="hero">
          <div>
            <p className="kicker">a small ink creature · est. just now</p>
            <h1 className="display mt-3 text-[clamp(3.1rem,11vw,7rem)]">
              Say it
              <br />
              to the
              <br />
              <span className="relative inline-block">
                blot.
                <svg
                  viewBox="0 0 120 60"
                  aria-hidden="true"
                  className="absolute -right-16 -top-4 hidden h-14 w-28 sm:block"
                >
                  <path
                    d="M4 48C26 18 62 8 100 20"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M92 12l12 7-13 5"
                    fill="none"
                    stroke="var(--ink)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="lead mt-6 max-w-[35rem]">
              A tiny ink creature on a sheet of paper. It listens, blinks, and keeps
              nothing. No transcript, no mood graph, no memory of you between visits.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/chat" className="btn btn--ink">
                open a session <span aria-hidden="true">→</span>
              </Link>
              <Link href="/signup" className="btn">
                make an account
              </Link>
            </div>

            <p className="mono mt-4 text-[color:var(--grey-2)]">
              free · one minute · no card · no streaks
            </p>

            <div className="mt-6 flex max-w-[32rem] items-start gap-3 border-l-2 border-[color:var(--ink)] pl-3">
              <p className="hand text-[1.45rem] leading-tight text-[color:var(--grey)]">
                &ldquo;It is not going to fix you. It will sit with you while you
                start.&rdquo;
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[31rem]">
            <span className="tape left-1/2 top-[-11px] -translate-x-1/2" aria-hidden="true" />
            <div className="sheet crop rotate-[1.2deg] p-4 sm:p-6">
              <div className="flex items-baseline justify-between border-b-2 border-dashed border-[color:var(--rule)] pb-2">
                <span className="mono">specimen no. 001</span>
                <span className="mono text-[color:var(--grey-2)]">ink / paper</span>
              </div>

              <Blot
                decorative
                mood="idle"
                className="mx-auto mt-3 aspect-square w-full max-w-[24rem]"
              />

              <div className="mt-3 flex items-baseline justify-between gap-2 border-t-2 border-dashed border-[color:var(--rule)] pt-2">
                <span className="hand text-[1.35rem]">it squeaks when poked</span>
                <span className="mono text-right text-[color:var(--grey-2)]">
                  blinks: often
                  <br />
                  remembers: nothing
                </span>
              </div>
            </div>
            <p className="hand absolute -bottom-8 right-0 rotate-[-4deg] text-[color:var(--grey)]">
              not a therapist. a listener.
            </p>
          </div>
        </section>

        <section id="how" className="border-t-2 border-[color:var(--ink)] py-12 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">how it works</p>
              <h2 className="display mt-2 text-[clamp(2.1rem,6vw,3.6rem)]">
                Three steps.
                <br />
                No homework.
              </h2>
            </div>
            <p className="mono max-w-[18rem] leading-relaxed text-[color:var(--grey)]">
              There is no onboarding quiz. No baseline assessment. No &ldquo;how are
              you feeling today&rdquo; gate you have to pass.
            </p>
          </div>

          <div className="steps">
            {steps.map((step) => (
              <article key={step.n} className="strip">
                <TornEdge />
                <div className="flex items-baseline justify-between pt-2">
                  <span className="mono font-bold">{step.n}</span>
                  <span className="mono text-[color:var(--grey-2)]">step</span>
                </div>
                <h3 className="mt-3 text-xl font-black leading-tight">{step.title}</h3>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-[color:var(--grey)]">
                  {step.body}
                </p>
                <TornEdge flip />
              </article>
            ))}
          </div>
        </section>

        <section id="is" className="border-t-2 border-[color:var(--ink)] py-12 sm:py-16">
          <div className="mb-8 max-w-[38rem]">
            <p className="kicker">is / is not</p>
            <h2 className="display mt-2 text-[clamp(2.1rem,6vw,3.6rem)]">
              A short, honest
              <br />
              inventory.
            </h2>
            <p className="lead mt-3">
              Knowing what a thing is not is most of the safety work. Blot is small on
              purpose.
            </p>
          </div>

          <div className="is-not">
            <div className="p-5 sm:p-6">
              <p className="kicker">blot is</p>
              <ul className="mt-3">
                {isList.map((item) => (
                  <li key={item}>
                    <span className="mono mt-0.5 shrink-0 font-bold" aria-hidden="true">
                      +
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 sm:p-6">
              <p className="kicker">blot is not</p>
              <ul className="mt-3">
                {isNotList.map((item) => (
                  <li key={item}>
                    <span className="mono mt-0.5 shrink-0 font-bold" aria-hidden="true">
                      −
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <section id="privacy" className="privacy-band py-12 sm:py-16">
        <div className="site-shell grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="kicker">the whole privacy policy, almost</p>
            <h2 className="display mt-2 text-[clamp(2.4rem,7vw,4.6rem)]">
              Your words.
              <br />
              Not our data.
            </h2>
            <p className="lead mt-4 max-w-[34rem]">
              There is no chat table in the database. No transcript in local storage. No
              analytics on message text. The conversation lives in the tab and dies with
              it — the burn button is theatre, not deletion.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/privacy" className="btn">
                read the full note
              </Link>
              <Link href="/chat" className="btn btn--ink">
                open a session
              </Link>
            </div>
          </div>

          <ul className="grid content-start gap-2">
            {[
              "No chat rows in Postgres",
              "No transcript in the browser",
              "No analytics of any kind",
              "No memory between sessions",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border border-[color:var(--grey-2)] px-3 py-2.5"
              >
                <span className="mono font-bold" aria-hidden="true">
                  [×]
                </span>
                <span className="mono">{item}</span>
              </li>
            ))}
            <li className="pt-2 text-[0.75rem] leading-relaxed text-[color:var(--grey-2)]">
              To write a reply, the last few messages go to the model provider for that
              request only. Blot stores nothing; Groq processes the request under its own
              terms.
            </li>
          </ul>
        </div>
      </section>

      <div className="site-shell">
        <section id="faq" className="py-12 sm:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">faq</p>
              <h2 className="display mt-2 text-[clamp(2.1rem,6vw,3.6rem)]">
                The awkward
                <br />
                questions.
              </h2>
            </div>
            <p className="hand max-w-[16rem] rotate-[-2deg] text-[color:var(--grey)]">
              yes, we thought about that one too
            </p>
          </div>

          <div className="faq">
            {faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p className="answer">{faq.a}</p>
              </details>
            ))}
          </div>

          <p className="mono mt-6 leading-relaxed text-[color:var(--grey-2)]">
            {DISCLAIMER}
          </p>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
