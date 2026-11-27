"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BlotMark from "@/components/blot/BlotMark";

interface AuthFormProps {
  mode: "login" | "signup";
  next: string;
}

export default function AuthForm({ mode, next }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (!isLogin) {
      if (password !== confirmPassword) {
        setError("Those two passwords don't match.");
        return;
      }
      if (password.length < 8) {
        setError("Use at least 8 characters.");
        return;
      }
      if (!name.trim()) {
        setError("Blot would like something to call you.");
        return;
      }
    }

    setLoading(true);
    try {
      const response = await fetch(
        isLogin ? "/api/auth/login" : "/api/auth/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(
            isLogin
              ? { email, password }
              : { email, password, name: name.trim() }
          ),
        }
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(
          data.error ??
            (isLogin
              ? "That email and password don't match."
              : "Could not create that account.")
        );
        setLoading(false);
        return;
      }

      router.replace(next);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try once more.");
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-baseline justify-between gap-3 border-b-2 border-[color:var(--ink)] pb-2">
        <p className="kicker">{isLogin ? "sign in" : "new account"}</p>
        <p className="mono text-[color:var(--grey-2)]">
          {isLogin ? "welcome back" : "one minute"}
        </p>
      </div>

      {error && (
        <p role="alert" className="notice notice--alert mb-4">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-3.5">
        {!isLogin && (
          <div className="field">
            <label htmlFor="auth-name">what should Blot call you?</label>
            <input
              id="auth-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              autoComplete="given-name"
              required
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">email</label>
          <input
            id="auth-email"
            type="email"
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            inputMode="email"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="auth-password">
            password{isLogin ? "" : " (8+ characters)"}
          </label>
          <input
            id="auth-password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={isLogin ? undefined : 8}
            required
          />
        </div>

        {!isLogin && (
          <div className="field">
            <label htmlFor="auth-confirm">confirm password</label>
            <input
              id="auth-confirm"
              type="password"
              className="input"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
        )}

        <button type="submit" className="btn btn--ink mt-1 w-full" disabled={loading}>
          {loading ? (isLogin ? "signing in…" : "making a blot…") : isLogin ? "sign in" : "make my account"}
        </button>
      </form>

      <p className="mt-4 border-t border-dashed border-[color:var(--rule)] pt-3 text-[0.8125rem] leading-relaxed text-[color:var(--grey)]">
        {isLogin ? "No account yet?" : "Already have a file here?"}{" "}
        <Link
          href={isLogin ? `/signup?next=${encodeURIComponent(next)}` : `/login?next=${encodeURIComponent(next)}`}
          className="font-bold underline decoration-2 underline-offset-4"
        >
          {isLogin ? "Make one" : "Sign in"}
        </Link>
        .
      </p>

      <p className="mono mt-3 flex items-center gap-2 leading-relaxed text-[color:var(--grey-2)]">
        <BlotMark className="shrink-0" />
        the account stores a name, an email and a password hash. never a chat.
      </p>
    </div>
  );
}
