import { NextResponse } from "next/server";
import { resolveIndianBrand } from "@/lib/medicines/indianBrands";

export const dynamic = "force-dynamic";

const UNAVAILABLE = "Information not available — ask your doctor or pharmacist.";
const cache = new Map<string, { at: number; value: MedicineDetailResponse }>();
const TTL_MS = 30 * 60 * 1000;

type MedicineDetailResponse = {
  brandName: string;
  saltQuery: string;
  composition: string | null;
  uses: string[];
  sideEffects: string[];
  warnings: string[];
  sources: string[];
  unavailableText: string;
};

function splitSection(values?: string[]) {
  const text = (values ?? []).join("\n").replace(/\s+/g, " ").trim();
  if (!text) return [];
  return text
    .split(/(?<=\.)\s+|;\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}

async function rxNormName(query: string) {
  const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(query)}&maxEntries=1`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    approximateGroup?: { candidate?: { rxcui?: string; name?: string }[] };
  };
  return json.approximateGroup?.candidate?.[0]?.name ?? null;
}

async function openFdaLabel(query: string) {
  const search = [
    `openfda.generic_name:"${query}"`,
    `openfda.substance_name:"${query}"`,
    `openfda.brand_name:"${query}"`,
  ].join(" OR ");
  const params = new URLSearchParams({ search, limit: "1" });
  const url = `https://api.fda.gov/drug/label.json?${params.toString()}`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    results?: Array<{
      indications_and_usage?: string[];
      adverse_reactions?: string[];
      warnings?: string[];
      boxed_warning?: string[];
      contraindications?: string[];
      openfda?: {
        generic_name?: string[];
        substance_name?: string[];
        brand_name?: string[];
      };
    }>;
  };
  return json.results?.[0] ?? null;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = (searchParams.get("name") ?? "").trim();
  const saltParam = (searchParams.get("saltQuery") ?? "").trim();
  if (!name && !saltParam) {
    return NextResponse.json(
      {
        brandName: "",
        saltQuery: "",
        composition: null,
        uses: [],
        sideEffects: [],
        warnings: [],
        sources: [],
        unavailableText: UNAVAILABLE,
      } satisfies MedicineDetailResponse,
      { status: 200 }
    );
  }

  const alias = resolveIndianBrand(name);
  const saltQuery = saltParam || alias?.saltQuery || name;
  const brandName = name || alias?.brandName || saltQuery;
  const cacheKey = `${brandName}|${saltQuery}`.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < TTL_MS) return NextResponse.json(cached.value);

  let rxName: string | null = null;
  let label: Awaited<ReturnType<typeof openFdaLabel>> = null;

  try {
    rxName = await rxNormName(saltQuery);
  } catch {
    rxName = null;
  }

  for (const candidate of [saltQuery, rxName, saltQuery.split("+")[0]?.trim()].filter(Boolean) as string[]) {
    try {
      label = await openFdaLabel(candidate);
      if (label) break;
    } catch {
      label = null;
    }
  }

  const composition =
    alias?.saltQuery ||
    rxName ||
    label?.openfda?.generic_name?.[0] ||
    label?.openfda?.substance_name?.join(" + ") ||
    null;
  const value: MedicineDetailResponse = {
    brandName,
    saltQuery,
    composition,
    uses: splitSection(label?.indications_and_usage),
    sideEffects: splitSection(label?.adverse_reactions),
    warnings: splitSection([...(label?.boxed_warning ?? []), ...(label?.warnings ?? []), ...(label?.contraindications ?? [])]),
    sources: [
      alias ? "Indian brand alias file" : null,
      rxName ? "RxNorm" : null,
      label ? "openFDA" : null,
    ].filter(Boolean) as string[],
    unavailableText: UNAVAILABLE,
  };
  cache.set(cacheKey, { at: Date.now(), value });
  return NextResponse.json(value);
}
