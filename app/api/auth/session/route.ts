import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSession();
  return NextResponse.json(
    {
      user: user
        ? { id: user.id, email: user.email, name: user.name, created_at: user.created_at }
        : null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
