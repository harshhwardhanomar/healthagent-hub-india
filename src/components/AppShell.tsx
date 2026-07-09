"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "./MemberContext";
import Disclaimer from "./Disclaimer";
import FloatingHealthCompanion from "./FloatingHealthCompanion";
import { useI18n, LANGUAGES, Bi } from "@/lib/i18n";

// Labels come from the translation files (M-021/M-022); keys map to locales/*.json.
const NAV = [
  { href: "/dashboard", key: "nav.home", icon: "🏠" },
  { href: "/companion", key: "nav.companion", icon: "💬" },
  { href: "/profile", key: "nav.profile", icon: "🪪" },
  { href: "/timeline", key: "nav.timeline", icon: "🗓️" },
  { href: "/symptoms", key: "nav.symptoms", icon: "📝" },
  { href: "/medicines", key: "nav.medicines", icon: "💊" },
  { href: "/allergies", key: "nav.allergies", icon: "🌼" },
  { href: "/labs", key: "nav.labs", icon: "🧪" },
  { href: "/photos", key: "nav.photos", icon: "📷" },
  { href: "/lifestyle", key: "nav.lifestyle", icon: "🌙" },
  { href: "/council", key: "nav.council", icon: "🤝" },
  { href: "/summary", key: "nav.summary", icon: "📄" },
  { href: "/settings", key: "nav.settings", icon: "⚙️" },
  { href: "/audit", key: "nav.audit", icon: "🔍" },
  { href: "/founder", key: "nav.founder", icon: "🧭" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMember } = useMember();
  const { t, lang, setLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);

  const langSelector = (
    <select
      aria-label={t("language.label")}
      className="w-full rounded-2xl border border-sand-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 shadow-sm focus:outline-none focus:ring-4 focus:ring-calm-200/60"
      value={lang}
      onChange={(e) => setLang(e.target.value as typeof lang)}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const nav = (
    <nav className="space-y-1.5">
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
              active
                ? "bg-white text-calm-900 shadow-[0_12px_28px_rgba(47,93,124,0.12)] ring-1 ring-calm-100"
                : "text-slate-500 hover:bg-white/70 hover:text-calm-800"
            }`}
          >
            <span
              aria-hidden
              className={`grid h-7 w-7 place-items-center rounded-xl text-sm ${
                active ? "bg-calm-50" : "bg-white/50 group-hover:bg-calm-50"
              }`}
            >
              {item.icon}
            </span>
            <span><Bi k={item.key} /></span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex">
      {/* Sidebar (desktop) */}
      <aside className="no-print sticky top-0 hidden h-screen w-72 shrink-0 flex-col gap-6 border-r border-white/70 bg-white/75 p-5 shadow-[18px_0_50px_rgba(47,93,124,0.07)] backdrop-blur-2xl md:flex">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-3xl p-2 transition hover:bg-white/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-full.png"
            alt=""
            aria-hidden
            className="h-12 w-12 rounded-2xl object-cover shadow-[0_10px_24px_rgba(47,93,124,0.14)]"
          />
          <div>
            <div className="font-semibold tracking-tight text-calm-900 leading-tight">
              HealthAgent Hub
            </div>
            <div className="text-xs text-slate-500">India · Family Health</div>
          </div>
        </Link>
        {activeMember && (
          <Link
            href="/members"
            className="flex items-center gap-3 rounded-3xl border border-white/80 bg-white/70 p-3 shadow-sm transition hover:bg-white hover:shadow-md"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-semibold shadow-sm"
              style={{ backgroundColor: activeMember.avatar_color ?? "#4aa8aa" }}
            >
              {activeMember.full_name.charAt(0)}
            </span>
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-900">{activeMember.full_name}</div>
              <div className="text-xs text-slate-500 capitalize">
                {activeMember.relationship} · switch
              </div>
            </div>
          </Link>
        )}
        {nav}
        <div className="mt-auto space-y-3">
          {langSelector}
          <button
            onClick={signOut}
            className="w-full rounded-2xl px-3.5 py-2 text-left text-sm font-medium text-slate-500 transition hover:bg-white/80 hover:text-slate-800"
          >
            ↩ {t("nav.signout")}
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-40 flex items-center justify-between border-b border-white/70 bg-white/80 px-4 py-3 shadow-sm backdrop-blur-2xl md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold tracking-tight text-calm-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-full.png" alt="" aria-hidden className="h-9 w-9 rounded-2xl object-cover shadow-sm" />
            HealthAgent Hub
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-2xl border border-sand-200/80 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm"
          >
            ☰
          </button>
        </header>
        {menuOpen && (
          <div className="no-print space-y-4 border-b border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur-2xl md:hidden">
            {activeMember && (
              <Link
                href="/members"
                onClick={() => setMenuOpen(false)}
                className="block rounded-2xl border border-sand-200/80 bg-white/80 px-3 py-2 text-sm font-semibold text-calm-800"
              >
                👤 {activeMember.full_name} (switch member)
              </Link>
            )}
            {nav}
            {langSelector}
            <button onClick={signOut} className="rounded-2xl px-3 py-2 text-sm font-medium text-slate-500">
              ↩ {t("nav.signout")}
            </button>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto space-y-8 px-4 py-5 md:px-10 md:py-10">
          {children}
          <div className="no-print pt-4">
            <Disclaimer />
          </div>
        </main>
        <FloatingHealthCompanion />
      </div>
    </div>
  );
}
