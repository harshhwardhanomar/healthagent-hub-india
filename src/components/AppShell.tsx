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
      className="w-full rounded-lg border border-sand-200 bg-white px-2 py-1.5 text-xs text-slate-600"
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
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-calm-100 text-calm-800"
                : "text-slate-600 hover:bg-sand-100"
            }`}
          >
            <span aria-hidden>{item.icon}</span>
            <span><Bi k={item.key} /></span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex">
      {/* Sidebar (desktop) */}
      <aside className="no-print hidden md:flex w-64 flex-col gap-6 border-r border-sand-200 bg-white p-5">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-full.png"
            alt=""
            aria-hidden
            className="h-11 w-11 rounded-full object-cover"
          />
          <div>
            <div className="font-bold text-calm-800 leading-tight">
              HealthAgent Hub
            </div>
            <div className="text-xs text-slate-500">India · Family Health</div>
          </div>
        </Link>
        {activeMember && (
          <Link
            href="/members"
            className="flex items-center gap-3 rounded-xl border border-sand-200 p-3 hover:bg-sand-50"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full text-white font-semibold"
              style={{ backgroundColor: activeMember.avatar_color ?? "#4aa8aa" }}
            >
              {activeMember.full_name.charAt(0)}
            </span>
            <div className="text-left">
              <div className="text-sm font-medium">{activeMember.full_name}</div>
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
            className="text-sm text-slate-500 hover:text-slate-700 text-left px-3.5"
          >
            ↩ {t("nav.signout")}
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print md:hidden flex items-center justify-between border-b border-sand-200 bg-white px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-calm-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-full.png" alt="" aria-hidden className="h-8 w-8 rounded-full object-cover" />
            HealthAgent Hub
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-sand-200 px-3 py-1.5 text-sm"
          >
            ☰
          </button>
        </header>
        {menuOpen && (
          <div className="no-print md:hidden border-b border-sand-200 bg-white p-4 space-y-4">
            {activeMember && (
              <Link
                href="/members"
                onClick={() => setMenuOpen(false)}
                className="block text-sm font-medium text-calm-700"
              >
                👤 {activeMember.full_name} (switch member)
              </Link>
            )}
            {nav}
            {langSelector}
            <button onClick={signOut} className="text-sm text-slate-500">
              ↩ {t("nav.signout")}
            </button>
          </div>
        )}

        <main className="flex-1 p-4 md:p-8 max-w-5xl w-full mx-auto space-y-6">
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
