"use client";

import { EMERGENCY_NUMBERS, MENTAL_HEALTH_HELPLINES } from "@/lib/emergency";
import { useSafetyT } from "@/lib/i18n";

// Emergency banner (SFX-03 variants + SFX-04 gated translations).
// Safety strings render in Hindi/Hinglish ONLY after the founder's native
// review flips SAFETY_TRANSLATIONS_APPROVED in src/lib/i18n — until then,
// English in every language mode. Behavior (full stop, no companion text)
// is identical across languages and variants, always.

export default function EmergencyBanner({
  variant = "general",
}: {
  variant?: "general" | "mental_health";
}) {
  const st = useSafetyT();

  if (variant === "mental_health") {
    return (
      <div
        role="alert"
        className="rounded-2xl border-2 border-alert-strong bg-alert-soft p-5 space-y-3"
      >
        <h3 className="text-lg font-bold text-alert-strong">
          {st("emergencyMH.title")}
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">
          {st("emergencyMH.body")}
        </p>
        <div className="flex flex-wrap gap-2">
          {MENTAL_HEALTH_HELPLINES.map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number}`}
              className="rounded-xl bg-alert-strong px-4 py-2 text-white font-semibold text-sm"
            >
              📞 {h.label}: {h.number === "18005990019" ? "1800-599-0019" : h.number}
            </a>
          ))}
          <a
            href="tel:112"
            className="rounded-xl border-2 border-alert-strong bg-white px-4 py-2 text-alert-strong font-semibold text-sm"
          >
            📞 Emergency: 112
          </a>
        </div>
        <p className="text-xs text-slate-500">{st("emergencyMH.paused")}</p>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-alert-strong bg-alert-soft p-5 space-y-3"
    >
      <h3 className="text-lg font-bold text-alert-strong">
        ⚠️ {st("emergency.title")}
      </h3>
      <p className="text-sm text-slate-700 leading-relaxed">
        {st("emergency.body")}
      </p>
      <div className="flex flex-wrap gap-2">
        {EMERGENCY_NUMBERS.map((e) => (
          <a
            key={e.number}
            href={`tel:${e.number}`}
            className="rounded-xl bg-alert-strong px-4 py-2 text-white font-semibold text-sm"
          >
            📞 {e.label}: {e.number}
          </a>
        ))}
      </div>
      <p className="text-xs text-slate-500">{st("emergency.paused")}</p>
    </div>
  );
}
