"use client";

import {
  Activity,
  Bell,
  Bot,
  BookOpenText,
  CalendarDays,
  Camera,
  ClipboardList,
  FileText,
  FlaskConical,
  HeartPulse,
  Home,
  Leaf,
  LucideIcon,
  MessageCircle,
  Pill,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";

export type SectionKey =
  | "dashboard"
  | "companion"
  | "profile"
  | "timeline"
  | "symptoms"
  | "medicines"
  | "allergies"
  | "labs"
  | "photos"
  | "lifestyle"
  | "wisdom"
  | "council"
  | "summary"
  | "settings"
  | "audit"
  | "founder"
  | "vitals";

const ICONS: Record<SectionKey, LucideIcon> = {
  dashboard: Home,
  companion: Bot,
  profile: Users,
  timeline: CalendarDays,
  symptoms: ClipboardList,
  medicines: Pill,
  allergies: ShieldCheck,
  labs: FlaskConical,
  photos: Camera,
  lifestyle: Leaf,
  wisdom: BookOpenText,
  council: Stethoscope,
  summary: FileText,
  settings: Settings,
  audit: Search,
  founder: Sparkles,
  vitals: HeartPulse,
};

const TONES: Record<SectionKey, string> = {
  dashboard: "bg-calm-50 text-calm-700 ring-calm-100",
  companion: "bg-calm-50 text-calm-700 ring-calm-100",
  profile: "bg-sand-50 text-slate-700 ring-sand-200",
  timeline: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  symptoms: "bg-rose-50 text-rose-700 ring-rose-100",
  medicines: "bg-teal-50 text-teal-700 ring-teal-100",
  allergies: "bg-amber-50 text-amber-700 ring-amber-100",
  labs: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  photos: "bg-sky-50 text-sky-700 ring-sky-100",
  lifestyle: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  wisdom: "bg-orange-50 text-orange-700 ring-orange-100",
  council: "bg-violet-50 text-violet-700 ring-violet-100",
  summary: "bg-slate-50 text-slate-700 ring-slate-200",
  settings: "bg-slate-50 text-slate-700 ring-slate-200",
  audit: "bg-slate-50 text-slate-700 ring-slate-200",
  founder: "bg-calm-50 text-calm-700 ring-calm-100",
  vitals: "bg-rose-50 text-rose-700 ring-rose-100",
};

export function sectionFromLabel(label: string): SectionKey {
  const text = label.toLowerCase();
  if (text.includes("medicine")) return "medicines";
  if (text.includes("lab") || text.includes("report")) return "labs";
  if (text.includes("timeline")) return "timeline";
  if (text.includes("symptom")) return "symptoms";
  if (text.includes("allerg")) return "allergies";
  if (text.includes("lifestyle") || text.includes("habit")) return "lifestyle";
  if (text.includes("wisdom") || text.includes("gita") || text.includes("meditation")) return "wisdom";
  if (text.includes("council")) return "council";
  if (text.includes("summary") || text.includes("doctor")) return "summary";
  if (text.includes("setting")) return "settings";
  if (text.includes("companion")) return "companion";
  if (text.includes("photo") || text.includes("scan")) return "photos";
  if (text.includes("profile") || text.includes("member")) return "profile";
  return "dashboard";
}

export default function SectionIcon({
  section,
  size = "md",
  className = "",
}: {
  section: SectionKey;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const Icon = ICONS[section];
  const box = size === "sm" ? "h-8 w-8 rounded-xl" : size === "lg" ? "h-14 w-14 rounded-2xl" : "h-10 w-10 rounded-2xl";
  const icon = size === "sm" ? 16 : size === "lg" ? 24 : 20;
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center ${box} ${TONES[section]} ring-1 ${className}`}
    >
      <Icon size={icon} strokeWidth={1.5} />
    </span>
  );
}

export { ICONS as SECTION_ICONS };
