export type LabOcrRow = {
  id: string;
  test_name: string;
  value: string;
  unit: string;
  reference_range: string;
  confidence: number;
  rawLine: string;
};

type TestPattern = {
  name: string;
  aliases: string[];
  units: string[];
};

const COMMON_TESTS: TestPattern[] = [
  { name: "Hemoglobin", aliases: ["hemoglobin", "haemoglobin", "hb"], units: ["g/dL", "gm/dL"] },
  { name: "Total WBC Count", aliases: ["total wbc", "wbc count", "leucocyte", "leukocyte", "tlc"], units: ["/cumm", "10^3/uL"] },
  { name: "Platelet Count", aliases: ["platelet", "plt"], units: ["lakhs/cumm", "10^3/uL"] },
  { name: "RBC Count", aliases: ["rbc count", "erythrocyte"], units: ["million/cumm", "10^6/uL"] },
  { name: "HbA1c", aliases: ["hba1c", "glycosylated hemoglobin", "glycated haemoglobin"], units: ["%"] },
  { name: "Fasting Blood Sugar", aliases: ["fasting blood sugar", "fasting glucose", "fbs"], units: ["mg/dL"] },
  { name: "Random Blood Sugar", aliases: ["random blood sugar", "random glucose", "rbs"], units: ["mg/dL"] },
  { name: "Total Cholesterol", aliases: ["total cholesterol", "cholesterol total"], units: ["mg/dL"] },
  { name: "HDL Cholesterol", aliases: ["hdl", "hdl cholesterol"], units: ["mg/dL"] },
  { name: "LDL Cholesterol", aliases: ["ldl", "ldl cholesterol"], units: ["mg/dL"] },
  { name: "Triglycerides", aliases: ["triglycerides", "tg"], units: ["mg/dL"] },
  { name: "TSH", aliases: ["tsh", "thyroid stimulating hormone"], units: ["uIU/mL", "mIU/L"] },
  { name: "T3", aliases: ["t3", "triiodothyronine"], units: ["ng/dL"] },
  { name: "T4", aliases: ["t4", "thyroxine"], units: ["ug/dL"] },
  { name: "SGOT / AST", aliases: ["sgot", "ast"], units: ["U/L"] },
  { name: "SGPT / ALT", aliases: ["sgpt", "alt"], units: ["U/L"] },
  { name: "Bilirubin Total", aliases: ["bilirubin total", "total bilirubin"], units: ["mg/dL"] },
  { name: "Creatinine", aliases: ["creatinine", "serum creatinine"], units: ["mg/dL"] },
  { name: "Urea", aliases: ["urea", "blood urea"], units: ["mg/dL"] },
  { name: "Uric Acid", aliases: ["uric acid"], units: ["mg/dL"] },
  { name: "Vitamin D", aliases: ["vitamin d", "25 hydroxy vitamin d", "25-oh vitamin d"], units: ["ng/mL"] },
  { name: "Vitamin B12", aliases: ["vitamin b12", "b12", "cyanocobalamin"], units: ["pg/mL"] },
];

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9.%/+\-\s]/g, " ").replace(/\s+/g, " ").trim();
}

function matchTest(line: string) {
  const normalized = normalize(line);
  return COMMON_TESTS.find((test) =>
    test.aliases.some((alias) => normalized.includes(normalize(alias)))
  );
}

function cleanRange(value: string) {
  return value.replace(/^(ref\.?|reference|range|normal|biological reference interval)\s*:?\s*/i, "").trim();
}

export function parseLabOcrText(text: string): LabOcrRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/[|•]/g, " ").replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 4);
  const rows: LabOcrRow[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const test = matchTest(line);
    const numberMatches = Array.from(line.matchAll(/(?<![a-zA-Z])\d+(?:\.\d+)?(?![a-zA-Z])/g));
    if (!test || numberMatches.length === 0) continue;

    const value = numberMatches[0][0];
    const afterValue = line.slice((numberMatches[0].index ?? 0) + value.length);
    const unitMatch =
      afterValue.match(/^\s*([a-zA-Zµ/uU%][a-zA-Z0-9µ/uU^.%/-]*)/) ??
      line.match(/\b(g\/dL|gm\/dL|mg\/dL|ng\/mL|pg\/mL|uIU\/mL|mIU\/L|U\/L|IU\/L|%|lakhs\/cumm|million\/cumm|\/cumm)\b/i);
    const unit = unitMatch?.[1] ?? test.units[0] ?? "";
    const rangeMatch =
      line.match(/(?:ref(?:erence)?\.?|range|normal|biological reference interval)\s*:?\s*([<>]?\s*\d+(?:\.\d+)?\s*(?:-|to|–)\s*[<>]?\s*\d+(?:\.\d+)?|[<>]\s*\d+(?:\.\d+)?)/i) ??
      afterValue.match(/([<>]?\s*\d+(?:\.\d+)?\s*(?:-|to|–)\s*[<>]?\s*\d+(?:\.\d+)?|[<>]\s*\d+(?:\.\d+)?)/i);
    const referenceRange = rangeMatch ? cleanRange(rangeMatch[1]) : "";
    const key = normalize(`${test.name}-${value}-${unit}-${referenceRange}`);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      id: `${Date.now()}-${rows.length}`,
      test_name: test.name,
      value,
      unit,
      reference_range: referenceRange,
      confidence: referenceRange ? 0.86 : unit ? 0.7 : 0.52,
      rawLine: line,
    });
  }

  return rows.slice(0, 40);
}

export function labConfidenceLabel(value: number) {
  if (value >= 0.8) return "High confidence";
  if (value >= 0.6) return "Medium confidence";
  return "Low confidence";
}
