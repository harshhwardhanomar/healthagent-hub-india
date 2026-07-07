"use client";

// Health Journey Timeline (missions M-001/M-002).
// A calm, chronological view of everything in one member's health vault.
// Derived from existing tables at read time — no timeline table exists (ADR-001).

import { useEffect, useMemo, useState } from "react";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import {
  fetchTimelineEvents,
  TimelineEvent,
  TimelineEventType,
  TIMELINE_TYPES,
} from "@/lib/timeline";

const DATE_PRESETS = [
  { key: "1m", label: "1 month", months: 1 },
  { key: "3m", label: "3 months", months: 3 },
  { key: "6m", label: "6 months", months: 6 },
  { key: "1y", label: "1 year", months: 12 },
  { key: "all", label: "All time", months: null as number | null },
];

const TYPE_META = Object.fromEntries(
  TIMELINE_TYPES.map((t) => [t.type, t])
) as Record<TimelineEventType, (typeof TIMELINE_TYPES)[number]>;

function monthLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function dayLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TimelinePage() {
  const { activeMember } = useMember();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTypes, setActiveTypes] = useState<Set<TimelineEventType>>(
    new Set(TIMELINE_TYPES.map((t) => t.type))
  );
  const [preset, setPreset] = useState("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!activeMember) return;
      setLoading(true);
      const data = await fetchTimelineEvents(activeMember.id);
      if (!cancelled) {
        setEvents(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [activeMember]);

  function toggleType(t: TimelineEventType) {
    setActiveTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  }

  const filtersActive =
    preset !== "all" || activeTypes.size !== TIMELINE_TYPES.length;

  function clearFilters() {
    setActiveTypes(new Set(TIMELINE_TYPES.map((t) => t.type)));
    setPreset("all");
  }

  const visible = useMemo(() => {
    const months = DATE_PRESETS.find((p) => p.key === preset)?.months ?? null;
    const cutoff =
      months === null
        ? null
        : new Date(new Date().setMonth(new Date().getMonth() - months));
    return events.filter((e) => {
      if (!activeTypes.has(e.type)) return false;
      if (cutoff === null) return true;
      if (e.date === null) return false; // undated events only appear in "All time"
      return new Date(e.date) >= cutoff;
    });
  }, [events, activeTypes, preset]);

  // Group into month buckets (undated last), preserving sort order.
  const groups = useMemo(() => {
    const out: { label: string; items: TimelineEvent[] }[] = [];
    for (const e of visible) {
      const label = e.date ? monthLabel(e.date) : "Undated entries";
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(e);
      else out.push({ label, items: [e] });
    }
    return out;
  }, [visible]);

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health Timeline"
        subtitle={`${activeMember.full_name}'s health story, in order — symptoms, medicines, labs, vitals, photos and summaries together.`}
      />

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {TIMELINE_TYPES.map((t) => {
            const on = activeTypes.has(t.type);
            return (
              <button
                key={t.type}
                onClick={() => toggleType(t.type)}
                aria-pressed={on}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  on
                    ? "border-calm-300 bg-calm-100 text-calm-800"
                    : "border-sand-200 bg-white text-slate-400"
                }`}
              >
                {t.icon} {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {DATE_PRESETS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPreset(p.key)}
              aria-pressed={preset === p.key}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                preset === p.key
                  ? "bg-calm-700 text-white"
                  : "bg-sand-100 text-slate-600 hover:bg-sand-200"
              }`}
            >
              {p.label}
            </button>
          ))}
          {filtersActive && (
            <button
              onClick={clearFilters}
              className="text-xs text-calm-700 underline underline-offset-2"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      {loading ? (
        <p className="text-sm text-slate-400">Loading the timeline…</p>
      ) : events.length === 0 ? (
        <div className="card text-center py-10">
          <p className="text-3xl mb-2">🗓️</p>
          <p className="font-medium text-calm-800">
            No health entries yet for {activeMember.full_name}.
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Start with a symptom, medicine or lab value — everything you record
            appears here in time order.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <div className="card text-center py-8">
          <p className="font-medium text-calm-800">
            Nothing matches these filters.
          </p>
          <button onClick={clearFilters} className="btn-secondary mt-3">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.label}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                {g.label}
              </h2>
              <ol className="relative border-l border-sand-200 ml-2 space-y-3">
                {g.items.map((e) => {
                  const meta = TYPE_META[e.type];
                  return (
                    <li key={`${e.type}-${e.id}`} className="ml-4">
                      <span
                        aria-hidden
                        className="absolute -left-[9px] mt-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] ring-1 ring-sand-200"
                      >
                        {meta.icon}
                      </span>
                      <div className="card py-3">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="text-xs text-slate-400">
                            {e.date ? dayLabel(e.date) : "No date"}
                          </span>
                          <span className="text-xs text-slate-300">·</span>
                          <span className="text-xs text-slate-400">
                            {meta.label}
                          </span>
                          {e.badge && (
                            <span
                              className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                e.badgeTone === "alert"
                                  ? "bg-red-100 text-red-700"
                                  : e.badgeTone === "strong"
                                    ? "bg-calm-100 text-calm-800"
                                    : "bg-sand-100 text-slate-500"
                              }`}
                            >
                              {e.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-medium text-slate-800">
                          {e.title}
                        </p>
                        {e.details && (
                          <p className="text-xs text-slate-500 mt-0.5">
                            {e.details}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
