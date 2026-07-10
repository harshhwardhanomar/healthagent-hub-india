"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "./MemberContext";
import Disclaimer from "./Disclaimer";
import FloatingHealthCompanion from "./FloatingHealthCompanion";
import WelcomeJourney from "./WelcomeJourney";
import { useI18n, LANGUAGES, Bi } from "@/lib/i18n";
import SectionIcon, { SectionKey } from "@/components/SectionIcon";
import TaskGuide from "@/components/TaskGuide";
import { LAST_TASK_KEY } from "@/components/TodayGuide";
import { ChevronDown, LogOut, Menu, UserRound, X } from "lucide-react";

type NavItem = { href: string; key: string; section: SectionKey };

// Founder feedback: the flat 15-item sidebar was overwhelming. The nav is now
// two always-visible anchors (Home, Timeline — the hero output) plus four
// collapsible groups. The group containing the current route auto-expands, and
// the user's open/closed choices persist per device.
// Note: /photos left out on purpose — photo capture now lives inside Symptoms.
const TOP_NAV: NavItem[] = [
  { href: "/dashboard", key: "nav.home", section: "dashboard" },
];

const NAV_GROUPS: { id: string; label: string; items: NavItem[] }[] = [
  {
    id: "record",
    label: "Record",
    items: [
      { href: "/symptoms", key: "nav.symptoms", section: "symptoms" },
      { href: "/lifestyle", key: "nav.lifestyle", section: "lifestyle" },
      { href: "/medicines", key: "nav.medicines", section: "medicines" },
      { href: "/allergies", key: "nav.allergies", section: "allergies" },
      { href: "/labs", key: "nav.labs", section: "labs" },
    ],
  },
  {
    id: "understand",
    label: "Understand",
    items: [
      { href: "/timeline", key: "nav.timeline", section: "timeline" },
      { href: "/wisdom", key: "nav.wisdom", section: "wisdom" },
    ],
  },
  {
    id: "prepare-ask",
    label: "Prepare & Ask",
    items: [
      { href: "/companion", key: "nav.companion", section: "companion" },
      { href: "/council", key: "nav.council", section: "council" },
      { href: "/summary", key: "nav.summary", section: "summary" },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      { href: "/profile", key: "nav.profile", section: "profile" },
      { href: "/settings", key: "nav.settings", section: "settings" },
      { href: "/audit", key: "nav.audit", section: "audit" },
      { href: "/founder", key: "nav.founder", section: "founder" },
    ],
  },
];

const NAV_OPEN_KEY = "hah_nav_open_v1";

function pageTheme(pathname: string) {
  if (pathname.startsWith("/wisdom")) return "wisdom";
  if (pathname.startsWith("/companion")) return "companion";
  if (pathname.startsWith("/council")) return "council";
  if (pathname.startsWith("/timeline") || pathname.startsWith("/labs")) return "insights";
  if (
    pathname.startsWith("/symptoms") ||
    pathname.startsWith("/lifestyle") ||
    pathname.startsWith("/medicines") ||
    pathname.startsWith("/allergies")
  ) {
    return "records";
  }
  if (pathname.startsWith("/summary")) return "summary";
  if (pathname.startsWith("/settings") || pathname.startsWith("/profile")) return "account";
  return "home";
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeMember } = useMember();
  const { t, lang, setLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const activeTheme = pageTheme(pathname);

  // Restore the user's expand/collapse choices, then always force-open the
  // group that contains the page they are on (never hide the active item).
  useEffect(() => {
    let stored: Record<string, boolean> = {};
    try {
      stored = JSON.parse(localStorage.getItem(NAV_OPEN_KEY) ?? "{}");
    } catch {
      // Ignore malformed local state; defaults apply.
    }
    const activeGroup = NAV_GROUPS.find((g) =>
      g.items.some((i) => pathname.startsWith(i.href))
    );
    setOpenGroups({
      ...stored,
      ...(activeGroup ? { [activeGroup.id]: true } : {}),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Remember the last meaningful area so the dashboard can offer a genuine
  // "continue where you left off" action after days away. No health text is
  // stored here — only a fixed app route and its navigation label.
  useEffect(() => {
    if (pathname === "/dashboard") return;
    const item = [...TOP_NAV, ...NAV_GROUPS.flatMap((group) => group.items)].find(
      (candidate) => pathname.startsWith(candidate.href)
    );
    if (!item) return;
    try {
      localStorage.setItem(
        LAST_TASK_KEY,
        JSON.stringify({ href: item.href, label: t(item.key) })
      );
    } catch {
      // Local storage may be unavailable; orientation still works without it.
    }
  }, [pathname, t]);

  function toggleGroup(id: string) {
    setOpenGroups((current) => {
      const next = { ...current, [id]: !current[id] };
      try {
        localStorage.setItem(NAV_OPEN_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable (private mode) — the toggle still works in memory.
      }
      return next;
    });
  }

  const langSelector = (
    <select
      aria-label={t("language.label")}
      className="w-full rounded-2xl border border-slate-200 bg-white/85 px-3 py-2 text-xs font-medium text-slate-600 shadow-sm focus:outline-none focus:ring-4 focus:ring-calm-200/60"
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

  const navLink = (item: NavItem, indent = false) => {
    const active = pathname.startsWith(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMenuOpen(false)}
        className={`group flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition duration-200 ease-premium ${
          indent ? "ml-2" : ""
        } ${
          active
            ? "bg-white text-calm-900 shadow-soft ring-1 ring-calm-100"
            : "text-slate-500 hover:bg-white/75 hover:text-calm-800"
        }`}
      >
        <SectionIcon section={item.section} size="sm" className={active ? "" : "opacity-80"} />
        <span><Bi k={item.key} /></span>
      </Link>
    );
  };

  const nav = (
    <nav className="space-y-1.5">
      {TOP_NAV.map((item) => navLink(item))}
      {NAV_GROUPS.map((group) => {
        const open = openGroups[group.id] === true;
        const hasActive = group.items.some((i) => pathname.startsWith(i.href));
        return (
          <div key={group.id} className="pt-1">
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={open}
              className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2 text-xs font-semibold uppercase tracking-wide transition duration-200 ease-premium ${
                hasActive ? "text-calm-800" : "text-slate-400 hover:text-calm-700"
              }`}
            >
              <span>{group.label}</span>
              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              />
            </button>
            {open && (
              <div className="space-y-1 pb-1">
                {group.items.map((item) => navLink(item, true))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div data-page-theme={activeTheme} className="app-theme flex min-h-screen">
      <aside className="app-shell-panel no-print sticky top-0 hidden h-screen w-72 shrink-0 flex-col gap-6 border-r border-white/80 p-5 shadow-[18px_0_50px_rgba(47,93,124,0.07)] backdrop-blur-2xl md:flex">
        <Link href="/dashboard" className="flex items-center gap-3 rounded-3xl p-2 transition duration-200 ease-premium hover:bg-white/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-full.png"
            alt=""
            aria-hidden
            className="h-12 w-12 rounded-2xl object-cover shadow-soft"
          />
          <div>
            <div className="font-semibold leading-tight tracking-tight text-calm-900">
              HealthAgent Hub
            </div>
            <div className="text-xs text-slate-500">India · Family Health</div>
          </div>
        </Link>

        {activeMember && (
          <Link
            href="/members"
            data-tour="member-selector"
            className="flex items-center gap-3 rounded-3xl border border-slate-200/70 bg-white/75 p-3 shadow-sm transition duration-200 ease-premium hover:bg-white hover:shadow-soft"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-2xl font-semibold text-white shadow-sm"
              style={{ backgroundColor: activeMember.avatar_color ?? "#4aa8aa" }}
            >
              {activeMember.full_name.charAt(0)}
            </span>
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-900">{activeMember.full_name}</div>
              <div className="text-xs capitalize text-slate-500">
                {activeMember.relationship} · switch
              </div>
            </div>
          </Link>
        )}

        {nav}

        <div className="mt-auto space-y-3">
          <TaskGuide />
          {langSelector}
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2 rounded-2xl px-3.5 py-2 text-left text-sm font-medium text-slate-500 transition duration-200 ease-premium hover:bg-white/80 hover:text-slate-800"
          >
            <LogOut size={16} strokeWidth={1.5} /> {t("nav.signout")}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-shell-panel no-print sticky top-0 z-40 flex items-center justify-between border-b border-white/80 px-4 py-3 shadow-sm backdrop-blur-2xl md:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold tracking-tight text-calm-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-full.png" alt="" aria-hidden className="h-9 w-9 rounded-2xl object-cover shadow-sm" />
            HealthAgent Hub
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid h-10 w-10 place-items-center rounded-2xl border border-slate-200 bg-white/85 text-slate-700 shadow-sm"
          >
            {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </header>

        {menuOpen && (
          <div className="app-shell-panel no-print space-y-4 border-b border-white/80 p-4 shadow-lg backdrop-blur-2xl md:hidden">
            {activeMember && (
              <Link
                href="/members"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/85 px-3 py-2 text-sm font-semibold text-calm-800"
              >
                <UserRound size={16} strokeWidth={1.5} /> {activeMember.full_name} (switch member)
              </Link>
            )}
            {nav}
            <TaskGuide compact />
            {langSelector}
            <button onClick={signOut} className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium text-slate-500">
              <LogOut size={16} strokeWidth={1.5} /> {t("nav.signout")}
            </button>
          </div>
        )}

        <main key={pathname} className="animate-page-in w-full max-w-6xl flex-1 space-y-8 px-4 py-5 md:mx-auto md:px-10 md:py-10">
          {children}
          {!pathname.startsWith("/wisdom") && (
            <div className="no-print pt-4">
              <Disclaimer />
            </div>
          )}
        </main>
        {!pathname.startsWith("/wisdom") && <FloatingHealthCompanion />}
        <WelcomeJourney />
      </div>
    </div>
  );
}
