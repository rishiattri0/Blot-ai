import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Room from "@/components/room/Room";
import { getSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The room — Blot",
  description: "A session-only conversation with a small ink creature.",
};

export default async function ChatPage() {
  const user = await getSession();
  if (!user) redirect("/login?next=/chat");

  return <Room user={{ name: user.name, email: user.email }} />;
}
