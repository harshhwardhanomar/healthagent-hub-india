import { NextResponse } from "next/server";
import { searchIndianBrands } from "@/lib/medicines/indianBrands";

export const dynamic = "force-dynamic";

type SearchItem = {
  key: string;
  label: string;
  saltQuery: string;
  form: string | null;
  sourceKind: "indian_brand" | "rxnorm";
  sourceLabel: "IN brand" | "Generic";
  rxcui?: string;
};

const cache = new Map<string, { at: number; items: SearchItem[] }>();
const TTL_MS = 10 * 60 * 1000;

async function rxNormApprox(query: string): Promise<SearchItem[]> {
  const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(query)}&maxEntries=8`;
  const res = await fetch(url, { next: { revalidate: 600 } });
  if (!res.ok) return [];
  const json = (await res.json()) as {
    approximateGroup?: { candidate?: { rxcui?: string; name?: string }[] };
  };
  return (json.approximateGroup?.candidate ?? [])
    .filter((item) => item.name || item.rxcui)
    .map((item) => ({
      key: `rxnorm-${item.rxcui ?? item.name}`,
      label: item.name ?? item.rxcui ?? query,
      saltQuery: item.name ?? query,
      form: null,
      sourceKind: "rxnorm" as const,
      sourceLabel: "Generic" as const,
      rxcui: item.rxcui,
    }));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") ?? "").trim();
  if (query.length < 2) return NextResponse.json({ items: [] });

  const key = query.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return NextResponse.json({ items: hit.items });

  const aliasItems: SearchItem[] = searchIndianBrands(query).map((entry) => ({
    key: `brand-${entry.brandName}`,
    label: entry.brandName,
    saltQuery: entry.saltQuery,
    form: entry.form,
    sourceKind: "indian_brand",
    sourceLabel: "IN brand",
  }));

  let rxItems: SearchItem[] = [];
  try {
    rxItems = await rxNormApprox(query);
  } catch {
    rxItems = [];
  }

  const seen = new Set<string>();
  const items = [...aliasItems, ...rxItems].filter((item) => {
    const dedupe = `${item.label.toLowerCase()}-${item.saltQuery.toLowerCase()}`;
    if (seen.has(dedupe)) return false;
    seen.add(dedupe);
    return true;
  });
  cache.set(key, { at: Date.now(), items });
  return NextResponse.json({ items });
}
