"use client";

// Latest lifestyle snapshot for the dashboard (mission M-010).
// Self-contained: fetches its own data so the dashboard stays untangled.

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { LifestyleLog } from "@/lib/types";

export default function LifestyleSnapshot({ memberId }: { memberId: string }) {
  const [log, setLog] = useState<LifestyleLog | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("lifestyle_logs")
        .select("*")
        .eq("family_member_id", memberId)
        .order("log_date", { ascending: false })
        .limit(1);
      setLog(((data as LifestyleLog[]) ?? [])[0] ?? null);
    })();
  }, [memberId]);

  const parts = log
    ? [
        log.sleep_hours != null && `sleep ${log.sleep_hours}h`,
        log.stress_level != null && `stress ${log.stress_level}/5`,
        log.water_glasses != null && `water ${log.water_glasses}`,
        log.exercise_minutes != null && `exercise ${log.exercise_minutes}min`,
        log.diet_notes,
      ].filter(Boolean)
    : [];

  return (
    <Link href="/lifestyle" className="card hover:shadow-md block">
      <div className="text-sm font-semibold text-calm-800 mb-1">🌙 Lifestyle</div>
      {log ? (
        <p className="text-xs text-slate-600">
          {new Date(log.log_date).toLocaleDateString("en-IN")}: {parts.join(" · ") || "noted"}
        </p>
      ) : (
        <p className="text-xs text-slate-400">
          No lifestyle notes yet — tap to add today&apos;s.
        </p>
      )}
    </Link>
  );
}
