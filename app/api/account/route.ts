import { NextResponse } from "next/server";
import { deleteSession, deleteUser, updateUserName } from "@/lib/db/auth";
import { clearSessionCookie, getSession, getSessionToken } from "@/lib/auth-session";
import { deleteAccountSchema, nameSchema } from "@/lib/validation";
import { logServerError } from "@/lib/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read that request." }, { status: 400 });
  }

  const parsed = nameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check that name." },
      { status: 400 }
    );
  }

  try {
    const updated = await updateUserName(user.id, parsed.data.name);
    if (!updated) return NextResponse.json({ error: "Could not save that." }, { status: 500 });
    return NextResponse.json({ user: { id: updated.id, email: updated.email, name: updated.name } });
  } catch (error) {
    logServerError("account-name", error);
    return NextResponse.json({ error: "Could not save that." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read that request." }, { status: 400 });
  }

  const parsed = deleteAccountSchema.safeParse(body);
  if (!parsed.success || parsed.data.email !== user.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Type your account email exactly to confirm." },
      { status: 400 }
    );
  }

  try {
    const token = await getSessionToken();
    if (token) await deleteSession(token);
    const deleted = await deleteUser(user.id);
    await clearSessionCookie();
    if (!deleted) return NextResponse.json({ error: "Could not delete that account." }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logServerError("account-delete", error);
    return NextResponse.json({ error: "Could not delete that account." }, { status: 500 });
  }
}
