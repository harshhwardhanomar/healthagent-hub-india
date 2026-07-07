// Basic lab trends (mission M-009). Groups observations by test name and
// computes a simple, honest indicator: improving / worsening / stable /
// insufficient data. NOT a diagnosis — "improving/worsening" only exists for
// tests whose better-direction is medically unambiguous (mapped below);
// everything else reports direction neutrally with "insufficient data".

import { LabReport } from "@/lib/types";

export type TrendIndicator = "improving" | "worsening" | "stable" | "insufficient data";

export type LabTrend = {
  testName: string;
  unit: string | null;
  points: { date: string; value: number }[];
  direction: "rising" | "falling" | "flat";
  indicator: TrendIndicator;
};

// Common Indian report values with an unambiguous "better" direction.
// Matching is on normalized (lowercased) substrings of the test name.
const LOWER_IS_BETTER = ["hba1c", "fasting glucose", "fasting blood sugar", "fbs", "post prandial", "ppbs", "glucose", "creatinine", "urea", "ldl", "total cholesterol", "cholesterol", "triglycer"];
const HIGHER_IS_BETTER = ["vitamin d", "vit d", "hdl", "hemoglobin", "haemoglobin", "hb "];
// TSH deliberately unmapped: both high and low are out of range — direction
// alone can't say "better", so it reports neutrally.

const STABLE_THRESHOLD = 0.05; // <5% change counts as stable

function betterDirection(testName: string): "lower" | "higher" | null {
  const t = testName.toLowerCase();
  if (LOWER_IS_BETTER.some((k) => t.includes(k))) return "lower";
  if (HIGHER_IS_BETTER.some((k) => t.includes(k))) return "higher";
  return null;
}

export function computeLabTrends(reports: LabReport[]): LabTrend[] {
  // Group by normalized test name + unit, dated by report_date.
  const groups = new Map<string, { testName: string; unit: string | null; points: { date: string; value: number }[] }>();
  for (const r of reports) {
    if (!r.report_date) continue;
    for (const o of r.lab_observations ?? []) {
      if (o.value == null) continue;
      const key = `${o.test_name.trim().toLowerCase()}|${o.unit ?? ""}`;
      if (!groups.has(key))
        groups.set(key, { testName: o.test_name.trim(), unit: o.unit ?? null, points: [] });
      groups.get(key)!.points.push({ date: r.report_date, value: o.value });
    }
  }

  const trends: LabTrend[] = [];
  // Array.from: the project's ts target doesn't allow direct MapIterator iteration.
  for (const g of Array.from(groups.values())) {
    g.points.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (g.points.length < 2) continue; // nothing to show
    const latest = g.points[g.points.length - 1].value;
    const prevAvg =
      g.points.slice(0, -1).reduce((s, p) => s + p.value, 0) / (g.points.length - 1);
    const change = prevAvg === 0 ? 0 : (latest - prevAvg) / Math.abs(prevAvg);
    const direction: LabTrend["direction"] =
      Math.abs(change) < STABLE_THRESHOLD ? "flat" : change > 0 ? "rising" : "falling";

    let indicator: TrendIndicator;
    const better = betterDirection(g.testName);
    if (g.points.length < 3) indicator = "insufficient data";
    else if (direction === "flat") indicator = "stable";
    else if (better === null) indicator = "insufficient data"; // no unambiguous better-direction
    else if ((better === "lower" && direction === "falling") || (better === "higher" && direction === "rising"))
      indicator = "improving";
    else indicator = "worsening";

    trends.push({ testName: g.testName, unit: g.unit, points: g.points, direction, indicator });
  }
  trends.sort((a, b) => a.testName.localeCompare(b.testName));
  return trends;
}
