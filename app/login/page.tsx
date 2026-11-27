import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import BlotMark from "@/components/blot/BlotMark";
import { getSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — Blot",
  description: "Sign in to open a session with Blot.",
};

function safeNext(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/chat";
  return value;
}

export default async function LoginPage({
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
            <p className="kicker">the room is this way</p>
            <h1 className="display mt-3 text-[clamp(2.8rem,8vw,5.4rem)]">
              Come in.
              <br />
              Wipe your
              <br />
              feet.
            </h1>
            <p className="lead mt-5 max-w-[30rem]">
              Blot is already on the desk, blinking at the ceiling. Your account is just
              a key to the room — it is not a profile of you.
            </p>
            <p className="hand mt-6 max-w-[22rem] rotate-[-2deg] text-[color:var(--grey)]">
              nothing you type will be waiting here tomorrow.
            </p>
          </section>

          <section className="sheet crop p-5 sm:p-6">
            <AuthForm mode="login" next={next} />
          </section>
        </div>

        <footer className="mono flex flex-wrap justify-between gap-2 border-t-2 border-[color:var(--ink)] pt-3 text-[color:var(--grey-2)]">
          <span>a supportive blob, not a doctor</span>
          <span>if today is an emergency, call your local number</span>
        </footer>
      </div>
    </main>
  );
}
