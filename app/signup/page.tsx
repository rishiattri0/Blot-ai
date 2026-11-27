import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import BlotMark from "@/components/blot/BlotMark";
import { getSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Make an account — Blot",
  description: "Create an account so Blot has somewhere to put your key.",
};

function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/chat";
  return value;
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSession();
  if (user) redirect("/chat");

  const params = await searchParams;
  const next = safeNext(params.next);

  return (
    <main className="paper-grid min-h-dvh">
      <div className="site-shell flex min-h-dvh flex-col py-6">
        <header className="masthead">
          <Link href="/" className="wordmark" aria-label="Blot home">
            <BlotMark />
            <span>Blot</span>
          </Link>
          <Link href="/" className="mono underline-offset-4 hover:underline">
            back to the paper
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1fr_26rem]">
          <section>
            <p className="kicker">one minute, one key</p>
            <h1 className="display mt-3 text-[clamp(2.8rem,8vw,5.4rem)]">
              Make a
              <br />
              blot.
            </h1>
            <p className="lead mt-5 max-w-[30rem]">
              A name, an email, a password. That is the whole file. No phone number, no
              birthday, no &ldquo;wellness profile&rdquo;, no questionnaire about your
              childhood.
            </p>
            <ul className="mt-6 max-w-[26rem] border-t-2 border-[color:var(--ink)]">
              {[
                "no chat history stored",
                "one httpOnly session cookie",
                "delete the account whenever",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 border-b border-dashed border-[color:var(--rule)] py-2.5 text-[0.875rem]"
                >
                  <span className="mono font-bold" aria-hidden="true">
                    +
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="sheet crop p-5 sm:p-6">
            <AuthForm mode="signup" next={next} />
          </section>
        </div>

        <footer className="mono flex flex-wrap justify-between gap-2 border-t-2 border-[color:var(--ink)] pt-3 text-[color:var(--grey-2)]">
          <span>a supportive blob, not a doctor</span>
          <span>by continuing you accept that Blot is a piece of paper</span>
        </footer>
      </div>
    </main>
  );
}
