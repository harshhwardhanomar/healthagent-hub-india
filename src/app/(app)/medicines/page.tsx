"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Allergy, Medication } from "@/lib/types";
import { Bi } from "@/lib/i18n";
import {
  INDIAN_BRAND_ALIASES,
  IndianBrandAlias,
  normalizeMedicineSearch,
} from "@/lib/medicines/indianBrands";
import { ocrFileToText } from "@/lib/ocr/client";
import EmptyState from "@/components/EmptyState";

const MEDICINE_DISCLAIMER =
  "Educational information only. Not medical advice. Always follow your doctor's prescription.";
const NOT_AVAILABLE = "Information not available — ask your doctor or pharmacist.";

type ApiSearchItem = {
  key: string;
  label: string;
  saltQuery: string;
  form: string | null;
  sourceKind: "indian_brand" | "rxnorm";
  sourceLabel: "IN brand" | "Generic";
  rxcui?: string;
};

type SearchItem = ApiSearchItem | {
  key: string;
  label: string;
  saltQuery: string;
  form: string | null;
  sourceKind: "saved";
  sourceLabel: "In your cabinet";
  medication: Medication;
};

type MedicineDetail = {
  brandName: string;
  saltQuery: string;
  composition: string | null;
  uses: string[];
  sideEffects: string[];
  warnings: string[];
  sources: string[];
  unavailableText: string;
};

type DetailTarget = {
  name: string;
  saltQuery?: string;
  sourceLabel: string;
  medication?: Medication;
};

type ConfirmDraft = {
  name: string;
  salt: string;
  dose: string;
  frequency: string;
  duration: string;
  notes: string;
};

type OcrDraftRow = {
  id: string;
  name: string;
  strength: string;
  frequency: string;
  duration: string;
  confidence: number;
  rawLine: string;
  matchedBrand?: string;
  matchedSalt?: string;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function compact(value: string) {
  return normalizeMedicineSearch(value).replace(/\s+/g, "");
}

function expandFrequency(value: string) {
  const v = value.trim().toLowerCase();
  const map: Record<string, string> = {
    od: "once daily",
    bd: "twice daily",
    tds: "three times daily",
    qid: "four times daily",
    hs: "at bedtime",
    sos: "as written by doctor / when needed",
    "1-0-0": "morning only",
    "0-1-0": "afternoon only",
    "0-0-1": "night only",
    "1-0-1": "morning and night",
    "1-1-1": "morning, afternoon, and night",
    "1-1-0": "morning and afternoon",
    "0-1-1": "afternoon and night",
  };
  return map[v] ?? value;
}

function matchAlias(line: string): IndianBrandAlias | null {
  const lineNorm = normalizeMedicineSearch(line);
  const lineCompact = compact(line);
  return (
    INDIAN_BRAND_ALIASES.find((entry) => {
      const names = [entry.brandName, ...entry.aliases];
      return names.some((name) => {
        const n = normalizeMedicineSearch(name);
        const c = compact(name);
        return lineNorm.includes(n) || lineCompact.includes(c);
      });
    }) ?? null
  );
}

function extractOcrRows(text: string): OcrDraftRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/[|•]/g, " ").replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 3);
  const rows: OcrDraftRow[] = [];
  const seen = new Set<string>();
  for (const line of lines) {
    const alias = matchAlias(line);
    const strength = line.match(/\b\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|%)\b/i)?.[0] ?? "";
    const freqRaw = line.match(/\b(?:1-0-1|1-1-1|1-0-0|0-1-0|0-0-1|1-1-0|0-1-1|OD|BD|TDS|QID|HS|SOS)\b/i)?.[0] ?? "";
    const duration = line.match(/\b(?:for\s*)?\d+\s*(?:day|days|week|weeks|month|months|d|w|m)\b/i)?.[0] ?? "";
    const likelyMedicine = alias || strength || freqRaw;
    if (!likelyMedicine) continue;
    const fallbackName =
      line
        .replace(strength, "")
        .replace(freqRaw, "")
        .replace(duration, "")
        .replace(/tab\.?|tablet|cap\.?|capsule|syp\.?|syrup|after food|before food/gi, "")
        .trim()
        .split(/\s+/)
        .slice(0, 4)
        .join(" ") || line;
    const name = alias?.brandName ?? fallbackName;
    const key = normalize(`${name}-${strength}-${freqRaw}-${duration}`);
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push({
      id: `${Date.now()}-${rows.length}`,
      name,
      strength,
      frequency: freqRaw ? expandFrequency(freqRaw) : "",
      duration,
      confidence: alias ? 0.88 : strength && freqRaw ? 0.68 : 0.46,
      rawLine: line,
      matchedBrand: alias?.brandName,
      matchedSalt: alias?.saltQuery,
    });
  }
  return rows.slice(0, 20);
}

function prescriptionDateFromNotes(notes?: string | null) {
  const match = notes?.match(/From prescription dated ([^\n.]+)/i);
  return match?.[1]?.trim() ?? null;
}

function confidenceLabel(value: number) {
  if (value >= 0.8) return "High confidence";
  if (value >= 0.55) return "Medium confidence";
  return "Low confidence";
}

function sectionContent(items: string[] | undefined, unavailableText = NOT_AVAILABLE) {
  if (!items?.length) return <p className="text-sm text-slate-400">{unavailableText}</p>;
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
      {items.map((item, index) => (
        <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
      ))}
    </ul>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-sand-200/80 bg-sand-50/50 p-3">
      <h3 className="text-xs font-semibold uppercase text-slate-500">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export default function MedicinesPage() {
  const { activeMember } = useMember();
  const [list, setList] = useState<Medication[]>([]);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [search, setSearch] = useState("");
  const [apiResults, setApiResults] = useState<ApiSearchItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selected, setSelected] = useState<DetailTarget | null>(null);
  const [detail, setDetail] = useState<MedicineDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmDraft, setConfirmDraft] = useState<ConfirmDraft>({
    name: "",
    salt: "",
    dose: "",
    frequency: "",
    duration: "",
    notes: "",
  });
  const [prescriptionOpen, setPrescriptionOpen] = useState(false);
  const [prescriptionPreviewUrl, setPrescriptionPreviewUrl] = useState<string | null>(null);
  const [prescriptionFileName, setPrescriptionFileName] = useState("");
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionDate, setPrescriptionDate] = useState("");
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrRows, setOcrRows] = useState<OcrDraftRow[]>([]);
  const [ocrText, setOcrText] = useState("");
  const [ocrFallback, setOcrFallback] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    dose: "",
    frequency: "",
    purpose: "",
    prescribed_by: "",
    started_on: "",
    notes: "",
  });
  const searchBoxRef = useRef<HTMLInputElement>(null);

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const [meds, alg] = await Promise.all([
      supabase
        .from("medications")
        .select("*")
        .eq("family_member_id", activeMember.id)
        .order("is_active", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase.from("allergies").select("*").eq("family_member_id", activeMember.id),
    ]);
    setList((meds.data as Medication[]) ?? []);
    setAllergies((alg.data as Allergy[]) ?? []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  useEffect(() => {
    return () => {
      if (prescriptionPreviewUrl) URL.revokeObjectURL(prescriptionPreviewUrl);
    };
  }, [prescriptionPreviewUrl]);

  useEffect(() => {
    const query = search.trim();
    setActiveIndex(0);
    if (query.length < 2) {
      setApiResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/medicines/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const json = (await res.json()) as { items?: ApiSearchItem[] };
        setApiResults(json.items ?? []);
      } catch {
        setApiResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const savedMatches: SearchItem[] = useMemo(() => {
    const q = normalize(search);
    if (q.length < 2) return [];
    return list
      .filter((m) => normalize(`${m.name} ${m.dose ?? ""} ${m.frequency ?? ""}`).includes(q))
      .slice(0, 6)
      .map((m) => ({
        key: `saved-${m.id}`,
        label: m.name,
        saltQuery: m.name,
        form: null,
        sourceKind: "saved" as const,
        sourceLabel: "In your cabinet" as const,
        medication: m,
      }));
  }, [list, search]);

  const results: SearchItem[] = useMemo(() => {
    const seen = new Set<string>();
    return [...savedMatches, ...apiResults].filter((item) => {
      const key = normalize(`${item.label} ${item.saltQuery}`);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [apiResults, savedMatches]);

  async function openDetail(target: DetailTarget) {
    setSelected(target);
    setDetail(null);
    setDetailLoading(true);
    setConfirmOpen(false);
    try {
      const params = new URLSearchParams({
        name: target.name,
        saltQuery: target.saltQuery ?? target.name,
      });
      const res = await fetch(`/api/medicines/detail?${params.toString()}`);
      const json = (await res.json()) as MedicineDetail;
      setDetail(json);
    } catch {
      setDetail({
        brandName: target.name,
        saltQuery: target.saltQuery ?? target.name,
        composition: target.saltQuery ?? null,
        uses: [],
        sideEffects: [],
        warnings: [],
        sources: [],
        unavailableText: NOT_AVAILABLE,
      });
    } finally {
      setDetailLoading(false);
    }
  }

  function chooseSearchItem(item: SearchItem) {
    setSearch(item.label);
    setApiResults([]);
    if (item.sourceKind === "saved") {
      openDetail({
        name: item.medication.name,
        saltQuery: item.saltQuery,
        sourceLabel: item.sourceLabel,
        medication: item.medication,
      });
      return;
    }
    openDetail({
      name: item.label,
      saltQuery: item.saltQuery,
      sourceLabel: item.sourceLabel,
    });
  }

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      chooseSearchItem(results[activeIndex]);
    }
    if (e.key === "Escape") {
      setApiResults([]);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("medications").insert({
      family_member_id: activeMember.id,
      name: form.name,
      dose: form.dose || null,
      frequency: form.frequency || null,
      purpose: form.purpose || null,
      prescribed_by: form.prescribed_by || null,
      started_on: form.started_on || null,
      notes: form.notes || null,
    });
    setForm({ name: "", dose: "", frequency: "", purpose: "", prescribed_by: "", started_on: "", notes: "" });
    setBusy(false);
    await load();
  }

  async function toggleActive(m: Medication) {
    const supabase = createClient();
    await supabase.from("medications").update({ is_active: !m.is_active }).eq("id", m.id);
    await load();
  }

  async function runOcr(file: File) {
    setOcrBusy(true);
    setOcrStatus("Reading prescription image...");
    setOcrRows([]);
    setOcrText("");
    setOcrFallback(false);
    try {
      const text = await ocrFileToText(file, (m) => {
        if (m.status) setOcrStatus(`${m.status}${m.progress ? ` ${Math.round(m.progress * 100)}%` : ""}`);
      });
      const rows = extractOcrRows(text);
      setOcrText(text);
      setOcrRows(rows);
      setOcrFallback(rows.length === 0);
      setOcrStatus(rows.length ? "Draft ready. Please review every field." : "We couldn't read this clearly.");
    } catch {
      setOcrRows([]);
      setOcrFallback(true);
      setOcrStatus("We couldn't read this clearly.");
    } finally {
      setOcrBusy(false);
    }
  }

  function handlePrescriptionFile(file: File | null) {
    if (prescriptionPreviewUrl) URL.revokeObjectURL(prescriptionPreviewUrl);
    if (!file) {
      setPrescriptionPreviewUrl(null);
      setPrescriptionFileName("");
      setPrescriptionFile(null);
      setOcrRows([]);
      setOcrText("");
      setOcrFallback(false);
      return;
    }
    setPrescriptionPreviewUrl(file.type === "application/pdf" ? null : URL.createObjectURL(file));
    setPrescriptionFileName(file.name);
    setPrescriptionFile(file);
    runOcr(file);
  }

  function updateOcrRow(id: string, patch: Partial<OcrDraftRow>) {
    setOcrRows((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function addOcrRow() {
    setOcrRows((rows) => [
      ...rows,
      {
        id: `${Date.now()}-${rows.length}`,
        name: "",
        strength: "",
        frequency: "",
        duration: "",
        confidence: 0.3,
        rawLine: "Manual row",
      },
    ]);
    setOcrFallback(false);
  }

  function removeOcrRow(id: string) {
    setOcrRows((rows) => rows.filter((row) => row.id !== id));
  }

  async function confirmOcrRows(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !prescriptionFile) return;
    const checkedRows = ocrRows.filter((row) => row.name.trim());
    if (!checkedRows.length) return;
    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setBusy(false);
      return;
    }

    const safeName = prescriptionFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${user.id}/${activeMember.id}/prescriptions/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("symptom-photos")
      .upload(path, prescriptionFile);

    if (uploadError) {
      setOcrStatus(`Private upload failed: ${uploadError.message}`);
      setBusy(false);
      return;
    }

    const prescriptionLabel = prescriptionDate || "not entered";
    await supabase.from("medications").insert(
      checkedRows.map((row) => ({
        family_member_id: activeMember.id,
        name: row.name.trim(),
        dose: row.strength.trim() || null,
        frequency: row.frequency.trim() || null,
        purpose: null,
        prescribed_by: null,
        started_on: prescriptionDate || null,
        notes:
          [
            `From prescription dated ${prescriptionLabel}.`,
            row.duration.trim() ? `Doctor-written duration: ${row.duration.trim()}` : null,
            row.matchedBrand && row.matchedSalt ? `Matched to: ${row.matchedBrand} — ${row.matchedSalt}` : null,
            `Private prescription image path: ${path}`,
            "OCR draft reviewed and confirmed by user.",
          ]
            .filter(Boolean)
            .join("\n") || null,
      }))
    );

    setPrescriptionOpen(false);
    setPrescriptionFile(null);
    setPrescriptionFileName("");
    setPrescriptionDate("");
    setOcrRows([]);
    setOcrText("");
    setOcrFallback(false);
    if (prescriptionPreviewUrl) {
      URL.revokeObjectURL(prescriptionPreviewUrl);
      setPrescriptionPreviewUrl(null);
    }
    setBusy(false);
    await load();
  }

  function startConfirmAdd() {
    if (!selected) return;
    setConfirmDraft({
      name: selected.name,
      salt: detail?.composition ?? selected.saltQuery ?? "",
      dose: "",
      frequency: "",
      duration: "",
      notes: detail?.composition ? `Salt/generic recorded from ${detail.sources.join(" / ") || "medicine detail lookup"}: ${detail.composition}` : "",
    });
    setConfirmOpen(true);
  }

  async function confirmAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !confirmDraft.name.trim() || !confirmDraft.dose.trim() || !confirmDraft.frequency.trim()) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("medications").insert({
      family_member_id: activeMember.id,
      name: confirmDraft.name.trim(),
      dose: confirmDraft.dose.trim(),
      frequency: confirmDraft.frequency.trim(),
      purpose: null,
      prescribed_by: null,
      started_on: null,
      notes: [
        confirmDraft.salt ? `Salt/generic: ${confirmDraft.salt}` : null,
        confirmDraft.duration ? `Doctor-prescribed duration entered by user: ${confirmDraft.duration}` : null,
        confirmDraft.notes || null,
      ].filter(Boolean).join("\n") || null,
    });
    setBusy(false);
    setConfirmOpen(false);
    await load();
  }

  const allergyMatches = useMemo(() => {
    const composition = normalize(detail?.composition ?? selected?.saltQuery ?? selected?.name ?? "");
    if (!composition) return [];
    return allergies.filter((a) => {
      const allergen = normalize(a.allergen);
      return allergen.length >= 3 && composition.includes(allergen);
    });
  }, [allergies, detail, selected]);

  if (!activeMember) return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Cabinet"
        subtitle={`Current and past medicines for ${activeMember.full_name}. The app records prescriptions; it never prescribes.`}
        section="medicines"
      />

      <section className="card max-w-5xl space-y-3">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <label htmlFor="medicine-search" className="label">Search medicine name</label>
            <div className="relative">
              <input
                ref={searchBoxRef}
                id="medicine-search"
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder="Try Dolo 650, Crocin, Pan-D, paracetamol..."
                autoComplete="off"
              />
            {search.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-30 max-h-80 overflow-y-auto rounded-2xl border border-sand-200 bg-white p-2 shadow-2xl">
                {searching && <p className="px-3 py-2 text-sm text-slate-500">Searching...</p>}
                {!searching && results.length === 0 && (
                  <p className="px-3 py-2 text-sm text-slate-500">{NOT_AVAILABLE}</p>
                )}
                {results.map((item, index) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`w-full rounded-xl px-3 py-2 text-left transition ${
                      index === activeIndex ? "bg-calm-50" : "hover:bg-sand-50"
                    }`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => chooseSearchItem(item)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{item.saltQuery || NOT_AVAILABLE}</div>
                      </div>
                      <span className="shrink-0 rounded-full bg-sand-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                        {item.sourceLabel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="btn-primary cursor-pointer">
              Upload prescription
              <input
                className="sr-only"
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => {
                  setPrescriptionOpen(true);
                  handlePrescriptionFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <label className="btn-secondary cursor-pointer">
              Use camera
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  setPrescriptionOpen(true);
                  handlePrescriptionFile(e.target.files?.[0] ?? null);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Search is for record keeping and education, not medicine recommendation. Indian brand matches use a curated alias file; education sections use openFDA/RxNorm when available.
          </p>
          <p className="text-xs leading-5 text-slate-500 lg:text-right">
            Your prescription is stored privately in your account and is never shared.
          </p>
        </div>
      </section>

      {prescriptionOpen && (
        <section className="card max-w-6xl space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Please check everything against your prescription. Nothing is saved yet.</h2>
              <p className="mt-1 text-sm text-slate-500">
                OCR can be wrong. Edit every row, remove mistakes, and add anything it missed before saving.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Your prescription is stored privately in your account and is never shared.
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setPrescriptionOpen(false);
                setPrescriptionFile(null);
                setPrescriptionFileName("");
                setOcrRows([]);
                setOcrFallback(false);
                setOcrStatus("");
              }}
            >
              Close
            </button>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-900">
            Please check carefully. Prescription photo extraction can be wrong. The app records your doctor's prescription; it does not recommend medicines or doses.
          </div>

          {!prescriptionFile && (
            <div className="grid gap-3 rounded-2xl border border-sand-200 bg-sand-50/60 p-4 sm:grid-cols-2">
              <label className="btn-primary cursor-pointer justify-center">
                Choose image or PDF
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    handlePrescriptionFile(e.target.files?.[0] ?? null);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
              <label className="btn-secondary cursor-pointer justify-center">
                Take photo on phone
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    handlePrescriptionFile(e.target.files?.[0] ?? null);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
            </div>
          )}

          {ocrBusy && (
            <div className="rounded-2xl border border-calm-200 bg-calm-50 p-3 text-sm font-medium text-calm-900">
              {ocrStatus || "Reading prescription..."}
            </div>
          )}

          {ocrFallback && (
            <div className="rounded-2xl border border-sand-200 bg-white p-3 text-sm font-medium text-slate-700">
              We couldn't read this clearly — add your medicines manually and keep the photo attached.
            </div>
          )}

          {prescriptionFile && (
            <form onSubmit={confirmOcrRows} className="grid gap-4 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
              <div className="space-y-3">
                <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
                  {prescriptionPreviewUrl ? (
                    <img src={prescriptionPreviewUrl} alt="Prescription preview" className="max-h-[70vh] w-full object-contain" />
                  ) : (
                    <div className="flex min-h-72 items-center justify-center p-6 text-center text-sm text-slate-500">
                      PDF selected: {prescriptionFileName}. OCR reads the first page for this V1 review.
                    </div>
                  )}
                </div>
                <div>
                  <label className="label">Prescription date</label>
                  <input
                    className="input"
                    type="date"
                    value={prescriptionDate}
                    onChange={(e) => setPrescriptionDate(e.target.value)}
                  />
                </div>
                <p className="text-xs leading-5 text-slate-500">
                  File: {prescriptionFileName}. Nothing is uploaded or saved until you press confirm.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">Extracted draft rows</h3>
                  <button type="button" className="btn-secondary" onClick={addOcrRow}>
                    Add row
                  </button>
                </div>

                <div className="space-y-3">
                  {ocrRows.length === 0 && (
                    <div className="rounded-2xl border border-sand-200 bg-sand-50/60 p-4 text-sm text-slate-500">
                      Add rows manually from the prescription photo before saving.
                    </div>
                  )}
                  {ocrRows.map((row) => (
                    <div key={row.id} className="rounded-2xl border border-sand-200 bg-white p-3 shadow-sm">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          row.confidence >= 0.8
                            ? "bg-calm-100 text-calm-800"
                            : row.confidence >= 0.55
                              ? "bg-amber-100 text-amber-800"
                              : "bg-sand-100 text-slate-600"
                        }`}>
                          {confidenceLabel(row.confidence)}
                        </span>
                        {row.matchedBrand && row.matchedSalt && (
                          <span className="rounded-full bg-sand-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                            Matched to: {row.matchedBrand} — {row.matchedSalt}
                          </span>
                        )}
                        <button type="button" className="text-xs font-semibold text-alert-strong" onClick={() => removeOcrRow(row.id)}>
                          Remove
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="label">Medicine name *</label>
                          <input className="input" value={row.name} onChange={(e) => updateOcrRow(row.id, { name: e.target.value })} />
                        </div>
                        <div>
                          <label className="label">Strength</label>
                          <input className="input" value={row.strength} onChange={(e) => updateOcrRow(row.id, { strength: e.target.value })} placeholder="As written, e.g. 500 mg" />
                        </div>
                        <div>
                          <label className="label">Frequency</label>
                          <input className="input" value={row.frequency} onChange={(e) => updateOcrRow(row.id, { frequency: e.target.value })} placeholder="As written by doctor" />
                        </div>
                        <div>
                          <label className="label">Duration</label>
                          <input className="input" value={row.duration} onChange={(e) => updateOcrRow(row.id, { duration: e.target.value })} placeholder="Optional" />
                        </div>
                      </div>
                      {row.rawLine && (
                        <p className="mt-2 text-xs leading-5 text-slate-400">OCR line: {row.rawLine}</p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={busy || ocrBusy || !ocrRows.some((row) => row.name.trim())}
                  >
                    {busy ? "Saving privately..." : "Confirm and save medicines"}
                  </button>
                  <button type="button" className="btn-secondary" onClick={addOcrRow}>
                    Add another medicine
                  </button>
                </div>
                <p className="text-xs leading-5 text-slate-500">
                  No autosave: rows and the prescription image are stored only after this confirmation.
                </p>
              </div>
            </form>
          )}
        </section>
      )}

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <h2 className="font-semibold text-slate-900">Manual prescription entry</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label"><Bi k="meds.name" /> *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Metformin" required />
          </div>
          <div>
            <label className="label"><Bi k="meds.dose" /></label>
            <input className="input" value={form.dose} onChange={(e) => setForm({ ...form, dose: e.target.value })} placeholder="Enter only what doctor prescribed" />
          </div>
          <div>
            <label className="label"><Bi k="meds.freq" /></label>
            <input className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} placeholder="Enter only what doctor prescribed" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label"><Bi k="meds.purpose" /></label>
            <input className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="As written / told to you" />
          </div>
          <div>
            <label className="label"><Bi k="meds.prescribedBy" /></label>
            <input className="input" value={form.prescribed_by} onChange={(e) => setForm({ ...form, prescribed_by: e.target.value })} placeholder="Doctor / clinic from prescription" />
          </div>
          <div>
            <label className="label"><Bi k="meds.startedOn" /></label>
            <input className="input" type="date" value={form.started_on} onChange={(e) => setForm({ ...form, started_on: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving..." : "Add medicine"}
        </button>
      </form>

      <div className="space-y-3">
        {list.length === 0 && (
          <EmptyState
            section="medicines"
            title="No medicines added yet"
            body="Add medicines from a prescription or enter them manually for a clean record."
          />
        )}
        {list.map((m) => (
          <div
            key={m.id}
            role="button"
            tabIndex={0}
            onClick={() => openDetail({ name: m.name, saltQuery: m.name, sourceLabel: "In your cabinet", medication: m })}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDetail({ name: m.name, saltQuery: m.name, sourceLabel: "In your cabinet", medication: m });
              }
            }}
            className={`card cursor-pointer transition hover:-translate-y-0.5 hover:border-calm-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-calm-300 ${!m.is_active ? "opacity-60" : ""}`}
            aria-label={`Open details for ${m.name}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">
                  Medicine: {m.name} {m.dose && <span className="text-slate-500">- {m.dose}</span>}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {m.frequency && `${m.frequency} - `}
                  {m.purpose && `for ${m.purpose} - `}
                  {m.prescribed_by && `by ${m.prescribed_by}`}
                </div>
                {prescriptionDateFromNotes(m.notes) && (
                  <div className="mt-2 inline-flex rounded-full bg-calm-50 px-2.5 py-1 text-xs font-semibold text-calm-800">
                    From prescription dated {prescriptionDateFromNotes(m.notes)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleActive(m);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium ${m.is_active ? "bg-calm-100 text-calm-800" : "bg-sand-100 text-slate-500"}`}
              >
                {m.is_active ? "Active - mark as past" : "Past - mark active"}
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-400">Tap to view educational details</p>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-900/45 p-3 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="medicine-detail-title"
          onClick={() => setSelected(null)}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-sand-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-sand-200 bg-white/95 p-4 backdrop-blur">
              <div>
                <p className="text-xs font-medium text-calm-700">Medicine education + record keeping</p>
                <h2 id="medicine-detail-title" className="text-2xl font-bold text-slate-900">{selected.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{selected.sourceLabel}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-full border border-sand-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-sand-50">
                Close
              </button>
            </div>

            <div className="space-y-3 p-4">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-900">
                {MEDICINE_DISCLAIMER}
              </div>

              {allergyMatches.length > 0 && (
                <div className="rounded-2xl border-2 border-alert-strong bg-alert-soft p-3 text-sm font-semibold text-alert-strong">
                  Recorded allergy match — tell your doctor: {allergyMatches.map((a) => a.allergen).join(", ")}
                </div>
              )}

              {detailLoading ? (
                <div className="rounded-2xl border border-sand-200 bg-sand-50 p-4 text-sm text-slate-500">Loading medicine information...</div>
              ) : (
                <>
                  <DetailSection title="Brand name + salt / generic composition">
                    <p className="text-sm text-slate-700">
                      <span className="font-medium">{detail?.brandName ?? selected.name}</span>
                      {" — "}
                      {detail?.composition ?? NOT_AVAILABLE}
                    </p>
                  </DetailSection>

                  <DetailSection title="What the salt does">
                    {sectionContent(detail?.uses, detail?.unavailableText)}
                  </DetailSection>

                  <DetailSection title="Common side effects">
                    {sectionContent(detail?.sideEffects, detail?.unavailableText)}
                  </DetailSection>

                  <DetailSection title="Warnings & allergy notes">
                    {sectionContent(detail?.warnings, detail?.unavailableText)}
                  </DetailSection>

                  {selected.medication && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <DetailSection title="As prescribed to you: dose">
                        <p className="text-sm text-slate-700">{selected.medication.dose ?? NOT_AVAILABLE}</p>
                      </DetailSection>
                      <DetailSection title="As prescribed to you: frequency">
                        <p className="text-sm text-slate-700">{selected.medication.frequency ?? NOT_AVAILABLE}</p>
                      </DetailSection>
                      {prescriptionDateFromNotes(selected.medication.notes) && (
                        <DetailSection title="Prescription source">
                          <p className="text-sm text-slate-700">
                            From prescription dated {prescriptionDateFromNotes(selected.medication.notes)}
                          </p>
                        </DetailSection>
                      )}
                    </div>
                  )}

                  <DetailSection title="Source">
                    <p className="text-sm text-slate-700">
                      Source: {detail?.sources.length ? detail.sources.join(" / ") : "openFDA / RxNorm"}.
                    </p>
                  </DetailSection>
                </>
              )}

              {!selected.medication && (
                <button type="button" className="btn-primary" onClick={startConfirmAdd}>
                  Add as active medicine
                </button>
              )}

              {confirmOpen && (
                <form onSubmit={confirmAdd} className="space-y-3 rounded-2xl border border-calm-200 bg-calm-50/60 p-3">
                  <h3 className="font-semibold text-calm-900">Confirm from your prescription</h3>
                  <p className="text-xs leading-5 text-slate-500">
                    Enter only what your registered doctor prescribed. The app does not suggest doses, frequency, or duration.
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="label">Medicine name</label>
                      <input className="input" value={confirmDraft.name} onChange={(e) => setConfirmDraft({ ...confirmDraft, name: e.target.value })} required />
                    </div>
                    <div>
                      <label className="label">Salt / generic</label>
                      <input className="input" value={confirmDraft.salt} onChange={(e) => setConfirmDraft({ ...confirmDraft, salt: e.target.value })} />
                    </div>
                    <div>
                      <label className="label">Doctor-prescribed dose *</label>
                      <input className="input" value={confirmDraft.dose} onChange={(e) => setConfirmDraft({ ...confirmDraft, dose: e.target.value })} required />
                    </div>
                    <div>
                      <label className="label">Doctor-prescribed frequency *</label>
                      <input className="input" value={confirmDraft.frequency} onChange={(e) => setConfirmDraft({ ...confirmDraft, frequency: e.target.value })} required />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label">Doctor-prescribed duration</label>
                      <input className="input" value={confirmDraft.duration} onChange={(e) => setConfirmDraft({ ...confirmDraft, duration: e.target.value })} placeholder="Optional, as written on prescription" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Notes</label>
                    <textarea className="input min-h-[72px]" value={confirmDraft.notes} onChange={(e) => setConfirmDraft({ ...confirmDraft, notes: e.target.value })} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="btn-primary" disabled={busy || !confirmDraft.dose.trim() || !confirmDraft.frequency.trim()}>
                      {busy ? "Saving..." : "Confirm and save active medicine"}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setConfirmOpen(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
