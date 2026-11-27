import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import SettingsPanel from "@/components/account/SettingsPanel";
import BlotMark from "@/components/blot/BlotMark";
import { getSession } from "@/lib/auth-session";
import { DISCLAIMER } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your file — Blot",
  description: "Account settings and the short data story.",
};

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login?next=/dashboard");

  const memberSince = new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  }).format(new Date(user.created_at));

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
            <Link href="/privacy" className="btn btn--small">
              privacy note
            </Link>
          </div>
        </header>

        <div className="grid gap-10 py-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section>
            <p className="kicker">your file</p>
            <h1 className="display mt-2 text-[clamp(2.6rem,7vw,4.4rem)]">
              Nothing
              <br />
              written
              <br />
              down.
            </h1>
            <p className="lead mt-4 max-w-[30rem]">
              This page exists so you can change a name, rotate a password, or remove
              the account. It is deliberately not a dashboard of your feelings.
            </p>

            <dl className="mt-6 border-2 border-[color:var(--ink)]">
              {[
                ["name", user.name],
                ["email", user.email],
                ["member since", memberSince],
                ["conversation rows", "0"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-[color:var(--rule)] px-3 py-2.5 last:border-b-0"
                >
                  <dt className="mono text-[color:var(--grey)]">{label}</dt>
                  <dd className="break-all text-[0.9375rem] font-medium">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 border-2 border-[color:var(--ink)] p-4">
              <p className="kicker">what is stored where</p>
              <ul className="mt-2">
                {[
                  "Name, email and a bcrypt hash — in the account table.",
                  "A session token — httpOnly cookie, seven days.",
                  "Theme and sound choice — this browser only.",
                  "Messages, check-ins, mood notes — nowhere.",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 border-b border-dashed border-[color:var(--rule)] py-2 text-[0.875rem] leading-relaxed last:border-b-0"
                  >
                    <span className="mono mt-0.5 shrink-0" aria-hidden="true">
                      —
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mono mt-4 max-w-[34rem] leading-relaxed text-[color:var(--grey-2)]">
              {DISCLAIMER}
            </p>
          </section>

          <section className="sheet crop p-5 sm:p-6">
            <SettingsPanel user={{ name: user.name, email: user.email }} />
          </section>
        </div>

        <footer className="mono flex flex-wrap justify-between gap-2 border-t-2 border-[color:var(--ink)] pt-3 text-[color:var(--grey-2)]">
          <span>deleting the account removes the name, email, hash and sessions</span>
          <span>it cannot remove what was never written down</span>
        </footer>
      </div>
    </main>
  );
}
