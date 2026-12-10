"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      callbackUrl: "/",
      redirect: false,
    });

    if (!result || result.error) {
      setLoading(false);
      setError(
        result?.error === "Configuration"
          ? "The server is not set up yet. NEXTAUTH_SECRET and the admin email and password are missing."
          : "Wrong email or password. Please try again."
      );
      return;
    }

    // Always land on the home screen (Dashboard), never on the last page.
    window.location.replace("/");
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#0F172A] px-4 py-10">
      {/* Soft brand glow behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-24 h-[420px] w-[420px] rounded-full bg-[#F59E0B]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full bg-[#0F766E]/25 blur-3xl"
      />

      <div className="relative w-full max-w-[420px] animate-card-in rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img
            src="/swabhimaan.jpg"
            alt=""
            aria-hidden="true"
            className="h-16 w-16 rounded-full ring-2 ring-[#F59E0B]/50"
          />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
            Swabhimaan
          </h1>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F59E0B]">
            Knowledge Movement
          </p>
          <p className="mt-3 text-sm text-slate-400">
            Team Leaders only. Sign in to open the CRM.
          </p>
        </div>

        <form onSubmit={handleSubmit} method="post" className="mt-7 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Email
            </span>
            <span className="relative">
              <Mail
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@swabhimaan.com"
                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1120] pl-10 pr-3 text-sm text-white placeholder:text-slate-600 focus:border-[#F59E0B]/70 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/25"
              />
            </span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Password
            </span>
            <span className="relative">
              <Lock
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-12 w-full rounded-xl border border-white/10 bg-[#0B1120] pl-10 pr-11 text-sm text-white placeholder:text-slate-600 focus:border-[#F59E0B]/70 focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:text-[#F59E0B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/40"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] text-sm font-bold text-[#0F172A] transition hover:bg-[#FBBF24] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck size={13} />
          Protected access · 13 Dec 2026
        </p>
      </div>
    </div>
  );
}
