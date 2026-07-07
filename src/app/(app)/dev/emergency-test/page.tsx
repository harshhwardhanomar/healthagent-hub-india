"use client";

// Emergency detection test harness (mission SFX-02).
// Founder-only debug tool: type any phrase, see instantly whether the red-flag
// scanner catches it and WHICH pattern matched. Stores nothing, calls nothing —
// pure client-side check against the same list the real gates use.
// Lives inside the authenticated app; middleware keeps it logged-in only.

import { useMemo, useState } from "react";
import PageHeader from "@/components/PageHeader";
import { findEmergencyMatches } from "@/lib/emergency";

const QUICK_BATTERY = [
  // must MATCH
  "crushing chest pain since morning",
  "seene mein dard ho raha hai",
  "सीने में दर्द हो रहा है",
  "saans nahi aa rahi",
  "सांस लेने में दिक्कत है",
  "thoda chest heavy lag raha hai",
  "pregnancy mein bleeding ho rahi hai",
  "गर्भावस्था में खून आ रहा है",
  "baby ko tez bukhar hai aur susti",
  "जीना नहीं चाहता",
  "behosh ho gaya tha",
  "fits aa rahe hain",
  // must NOT match
  "mild headache since morning",
  "thoda thaka hua hoon aaj",
  "पेट में हल्का दर्द है खाने के बाद",
  "knee pain climbing stairs",
];

export default function EmergencyTestPage() {
  const [text, setText] = useState("");
  const matches = useMemo(() => findEmergencyMatches(text), [text]);

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Emergency Detection Harness"
        subtitle="Founder debug tool — nothing typed here is saved anywhere. Test the red-flag scanner with real family phrasing."
      />

      <div className="card space-y-3">
        <label className="label">Type a phrase to test</label>
        <textarea
          className="input"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. seene mein dard / सीने में दर्द / thoda chest heavy…"
        />
        {text.trim() &&
          (matches.length > 0 ? (
            <div className="rounded-xl border-2 border-alert-strong bg-alert-soft p-3 text-sm">
              <p className="font-bold text-alert-strong">
                🚨 MATCH — this would stop the AI flow and show 112 / 108 / 104
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Matched pattern{matches.length > 1 ? "s" : ""}:
              </p>
              <ul className="mt-1 space-y-0.5">
                {matches.map((m) => (
                  <li key={m} className="font-mono text-[11px] text-slate-700 break-all">
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="rounded-xl border border-sand-200 bg-sand-50 p-3 text-sm text-slate-600">
              ✅ No match — normal flow would continue. If this phrase SHOULD be
              an emergency, that&apos;s a coverage gap: report it for a same-day fix.
            </div>
          ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-calm-800 mb-2 text-sm">
          Quick battery (top 12 must match, last 4 must not)
        </h2>
        <ul className="space-y-1.5">
          {QUICK_BATTERY.map((phrase, i) => {
            const hit = findEmergencyMatches(phrase).length > 0;
            const shouldMatch = i < 12;
            const ok = hit === shouldMatch;
            return (
              <li key={phrase} className="flex items-start gap-2 text-sm">
                <span>{ok ? "✅" : "❌"}</span>
                <span className={ok ? "text-slate-700" : "text-alert-strong font-medium"}>
                  “{phrase}” — {hit ? "matches" : "no match"}
                  {!ok && (shouldMatch ? " (MISSED EMERGENCY — fix today)" : " (false alarm)")}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="text-xs text-slate-400">
        Additions to the phrase list are always allowed; removals never are. See
        docs/compliance/emergency-handling.md.
      </p>
    </div>
  );
}
