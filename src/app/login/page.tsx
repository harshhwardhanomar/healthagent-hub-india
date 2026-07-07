"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Disclaimer from "@/components/Disclaimer";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setError(error.message);
      else {
        router.push("/dashboard");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) setError(error.message);
      else
        setInfo(
          "Account created. If email confirmation is enabled in Supabase, please check your inbox — otherwise you can sign in now."
        );
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-b from-calm-50 to-sand-50">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          {/* The approved brand artwork, used as-is. It carries the name and
              tagline itself, so no duplicate text heading is rendered here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-full.png"
            alt="HealthAgent Hub India — Wisdom, Science, Care. Holistic health, smarter journeys, stronger families."
            className="w-64 max-w-full mx-auto rounded-2xl"
          />
          <p className="text-sm text-slate-500">
            Your family&apos;s private health companion
          </p>
        </div>

        <form onSubmit={submit} className="card space-y-4">
          <div className="flex rounded-xl bg-sand-100 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`flex-1 rounded-lg py-2 ${
                mode === "signin" ? "bg-white shadow-sm text-calm-800" : "text-slate-500"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-lg py-2 ${
                mode === "signup" ? "bg-white shadow-sm text-calm-800" : "text-slate-500"
              }`}
            >
              Create account
            </button>
          </div>

          {mode === "signup" && (
            <div>
              <label className="label">Your name</label>
              <input
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aravind Kumar"
                required
              />
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </div>

          {error && (
            <p className="text-sm text-alert-strong bg-alert-soft rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          {info && (
            <p className="text-sm text-calm-700 bg-calm-50 rounded-lg px-3 py-2">
              {info}
            </p>
          )}

          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>

        <Disclaimer />
      </div>
    </div>
  );
}
