"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRoom } from "@/store/useRoom";

interface SettingsPanelProps {
  user: { name: string; email: string };
}

type Notice = { kind: "ok" | "error"; text: string } | null;

function Section({
  index,
  title,
  children,
  note,
}: {
  index: string;
  title: string;
  children: React.ReactNode;
  note?: string;
}) {
  return (
    <section className="border-t-2 border-[color:var(--ink)] py-4 first:border-t-0 first:pt-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="text-[0.9375rem] font-bold">{title}</h3>
        <span className="mono text-[color:var(--grey-2)]">{index}</span>
      </div>
      {children}
      {note && <p className="mono mt-2 leading-relaxed text-[color:var(--grey-2)]">{note}</p>}
    </section>
  );
}

export default function SettingsPanel({ user }: SettingsPanelProps) {
  const router = useRouter();
  const theme = useRoom((state) => state.theme);
  const setTheme = useRoom((state) => state.setTheme);
  const soundsOn = useRoom((state) => state.soundsOn);
  const setSounds = useRoom((state) => state.setSounds);
  const burnConversation = useRoom((state) => state.burnConversation);
  const hydrate = useRoom((state) => state.hydrate);

  // The dashboard can be opened directly; make sure saved paper/sound match.
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const [name, setName] = useState(user.name);
  const [nameNotice, setNameNotice] = useState<Notice>(null);
  const [nameSaving, setNameSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteEmail, setDeleteEmail] = useState("");
  const [deleteNotice, setDeleteNotice] = useState<Notice>(null);
  const [deleting, setDeleting] = useState(false);

  const [signingOut, setSigningOut] = useState(false);

  const saveName = async (event: React.FormEvent) => {
    event.preventDefault();
    setNameNotice(null);
    setNameSaving(true);
    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setNameNotice({ kind: "error", text: data.error ?? "Could not save that." });
        return;
      }
      setNameNotice({ kind: "ok", text: "Saved. Blot will use it." });
      router.refresh();
    } catch {
      setNameNotice({ kind: "error", text: "Could not reach the server." });
    } finally {
      setNameSaving(false);
    }
  };

  const savePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordNotice(null);
    if (newPassword.length < 8) {
      setPasswordNotice({ kind: "error", text: "Use at least 8 characters." });
      return;
    }
    setPasswordSaving(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setPasswordNotice({ kind: "error", text: data.error ?? "Could not save that." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPasswordNotice({
        kind: "ok",
        text: "Changed. Every other signed-in device was signed out.",
      });
      router.refresh();
    } catch {
      setPasswordNotice({ kind: "error", text: "Could not reach the server." });
    } finally {
      setPasswordSaving(false);
    }
  };

  const signOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      /* the cookie is cleared client-side by the redirect anyway */
    }
    burnConversation();
    router.replace("/");
    router.refresh();
  };

  const deleteAccount = async () => {
    setDeleteNotice(null);
    setDeleting(true);
    try {
      const response = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: deleteEmail }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setDeleteNotice({ kind: "error", text: data.error ?? "Could not delete that." });
        return;
      }
      burnConversation();
      router.replace("/");
      router.refresh();
    } catch {
      setDeleteNotice({ kind: "error", text: "Could not reach the server." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <Section index="01" title="What Blot calls you">
        <form onSubmit={saveName} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="field flex-1">
            <label htmlFor="settings-name">name</label>
            <input
              id="settings-name"
              className="input"
              value={name}
              maxLength={40}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="given-name"
            />
          </div>
          <button type="submit" className="btn btn--small" disabled={nameSaving}>
            {nameSaving ? "saving…" : "save"}
          </button>
        </form>
        {nameNotice && (
          <p
            role={nameNotice.kind === "error" ? "alert" : "status"}
            className="notice notice--alert mt-2"
          >
            {nameNotice.text}
          </p>
        )}
      </Section>

      <Section index="02" title="Password" note="Changing it signs out every other device.">
        <form onSubmit={savePassword} className="flex flex-col gap-2">
          <div className="field">
            <label htmlFor="current-password">current password</label>
            <input
              id="current-password"
              type="password"
              className="input"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-password">new password (8+ characters)</label>
            <input
              id="new-password"
              type="password"
              className="input"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
          <button type="submit" className="btn btn--small self-start" disabled={passwordSaving}>
            {passwordSaving ? "changing…" : "change password"}
          </button>
        </form>
        {passwordNotice && (
          <p
            role={passwordNotice.kind === "error" ? "alert" : "status"}
            className="notice notice--alert mt-2"
          >
            {passwordNotice.text}
          </p>
        )}
      </Section>

      <Section index="03" title="Paper or ink">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Theme">
          {(
            [
              { id: "paper", label: "paper", note: "ink on cream" },
              { id: "ink", label: "ink", note: "cream on ink" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              className="btn btn--small justify-start"
              aria-pressed={theme === option.id}
              style={
                theme === option.id
                  ? { background: "var(--ink)", color: "var(--paper)" }
                  : undefined
              }
              onClick={() => setTheme(option.id)}
            >
              {option.label}
              <span className="ml-auto font-normal normal-case opacity-70">
                {option.note}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-dashed border-[color:var(--rule)] pt-3">
          <div>
            <p className="text-[0.875rem] font-bold">Squeaks &amp; paper sounds</p>
            <p className="mono text-[color:var(--grey)]">
              one tiny chirp when you poke it
            </p>
          </div>
          <button
            type="button"
            className="btn btn--small"
            aria-pressed={soundsOn}
            onClick={() => setSounds(!soundsOn)}
          >
            {soundsOn ? "on" : "muted"}
          </button>
        </div>
      </Section>

      <Section index="04" title="The account">
        <p className="mono mb-2 break-all text-[color:var(--grey)]">{user.email}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn--small" onClick={signOut} disabled={signingOut}>
            {signingOut ? "signing out…" : "sign out"}
          </button>
          <Link href="/privacy" className="btn btn--small btn--bare">
            privacy note
          </Link>
        </div>

        <div className="mt-4 border-t border-dashed border-[color:var(--rule)] pt-3">
          {!confirmingDelete ? (
            <button
              type="button"
              className="mono text-left text-[color:var(--grey)] underline decoration-2 underline-offset-4 hover:text-[color:var(--ink)]"
              onClick={() => setConfirmingDelete(true)}
            >
              delete this account
            </button>
          ) : (
            <div>
              <p className="text-[0.875rem] leading-relaxed">
                This removes your account, name, email, password hash and sessions. It
                also clears this conversation. Type{" "}
                <strong className="break-all">{user.email}</strong> to confirm.
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  className="input flex-1"
                  value={deleteEmail}
                  onChange={(event) => setDeleteEmail(event.target.value)}
                  aria-label="Type your email to confirm account deletion"
                  autoComplete="off"
                />
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  disabled={deleting || deleteEmail.trim().toLowerCase() !== user.email.toLowerCase()}
                  onClick={deleteAccount}
                >
                  {deleting ? "deleting…" : "delete for good"}
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--bare"
                  onClick={() => {
                    setConfirmingDelete(false);
                    setDeleteEmail("");
                    setDeleteNotice(null);
                  }}
                >
                  cancel
                </button>
              </div>
              {deleteNotice && (
                <p role="alert" className="notice notice--alert mt-2">
                  {deleteNotice.text}
                </p>
              )}
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
