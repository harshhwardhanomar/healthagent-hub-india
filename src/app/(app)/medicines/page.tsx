"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { Medication } from "@/lib/types";
import { Bi } from "@/lib/i18n";

const MEDICINE_DISCLAIMER =
  "Medicine information is educational. Follow your registered doctor’s prescription. Do not start, stop, or change medicines because of this app.";
const DEMO_SOURCE_LABEL = "Demo educational data — verify with doctor/pharmacist.";
const NOT_AVAILABLE = "Not available yet";

type DemoMedicineInfo = {
  composition: string;
  uses: string[];
  sideEffects: string[];
  precautions: string[];
};

type MedicineDetailTarget = {
  id?: string;
  name: string;
  dose: string | null;
  frequency: string | null;
  purpose: string | null;
  prescribed_by: string | null;
  started_on: string | null;
  is_active: boolean | null;
  notes: string | null;
  sourceKind: "saved" | "demo";
};

type SearchResult = {
  key: string;
  name: string;
  composition: string | null;
  status: string;
  target: MedicineDetailTarget;
};

type PrescriptionDraft = {
  name: string;
  dose: string;
  frequency: string;
  notes: string;
};

const DEMO_MEDICINE_INFO: Record<string, DemoMedicineInfo> = {
  paracetamol: {
    composition: "Paracetamol / Acetaminophen",
    uses: ["Used by doctors for fever and mild-to-moderate pain support."],
    sideEffects: [
      "Nausea or stomach discomfort can occur in some people.",
      "Allergic rash is uncommon but possible.",
    ],
    precautions: [
      "Too much paracetamol can harm the liver.",
      "People with liver disease or heavy alcohol use should confirm safety with a doctor.",
    ],
  },
  cetirizine: {
    composition: "Cetirizine hydrochloride",
    uses: ["Used by doctors for allergy symptoms such as sneezing, itching, watery eyes, or hives."],
    sideEffects: ["Sleepiness, dry mouth, tiredness, or dizziness can occur."],
    precautions: [
      "Avoid driving or risky work if it causes sleepiness.",
      "People with kidney problems should confirm use with a doctor.",
    ],
  },
  metformin: {
    composition: "Metformin hydrochloride",
    uses: ["Used by doctors in type 2 diabetes care to help manage blood sugar."],
    sideEffects: ["Nausea, loose stools, stomach upset, or metallic taste can occur."],
    precautions: [
      "Kidney function is important for safe use.",
      "Tell the doctor about dehydration, severe vomiting, or planned contrast scans.",
    ],
  },
  amlodipine: {
    composition: "Amlodipine",
    uses: ["Used by doctors for high blood pressure and some chest-pain related heart conditions."],
    sideEffects: ["Ankle swelling, flushing, headache, dizziness, or tiredness can occur."],
    precautions: [
      "Report new swelling, fainting, or severe dizziness to a doctor.",
      "Blood pressure medicines should not be changed without the prescribing doctor.",
    ],
  },
  pantoprazole: {
    composition: "Pantoprazole",
    uses: ["Used by doctors for acid reflux, gastritis, and ulcer-related acid control."],
    sideEffects: ["Headache, nausea, stomach pain, gas, or loose stools can occur."],
    precautions: [
      "Long-term use should be reviewed by a doctor.",
      "Tell the doctor about persistent vomiting, black stools, weight loss, or swallowing trouble.",
    ],
  },
};

const DEMO_MEDICINE_NAMES: Record<string, string> = {
  paracetamol: "Paracetamol",
  cetirizine: "Cetirizine",
  metformin: "Metformin",
  amlodipine: "Amlodipine",
  pantoprazole: "Pantoprazole",
};

function normalizeMedicineName(name: string) {
  return name.toLowerCase().replace(/[^a-z]/g, "");
}

function getDemoMedicineInfo(name: string) {
  const normalized = normalizeMedicineName(name);
  return Object.entries(DEMO_MEDICINE_INFO).find(([key]) => normalized.includes(key))?.[1] ?? null;
}

function toDetailTarget(medicine: Medication): MedicineDetailTarget {
  return { ...medicine, sourceKind: "saved" };
}

function toDemoTarget(key: string): MedicineDetailTarget {
  return {
    name: DEMO_MEDICINE_NAMES[key] ?? key,
    dose: null,
    frequency: null,
    purpose: null,
    prescribed_by: null,
    started_on: null,
    is_active: null,
    notes: null,
    sourceKind: "demo",
  };
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-sand-200 bg-sand-50/50 p-3">
      <h3 className="text-xs font-semibold uppercase text-slate-500">{title}</h3>
      <div className="mt-1 text-sm text-slate-700">{children}</div>
    </section>
  );
}

function TextOrNA({ value }: { value?: string | null }) {
  return value ? <span>{value}</span> : <span className="text-slate-400">{NOT_AVAILABLE}</span>;
}

function ListOrNA({ items }: { items?: string[] }) {
  if (!items?.length) return <span className="text-slate-400">{NOT_AVAILABLE}</span>;
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function MedicinesPage() {
  const { activeMember } = useMember();
  const [list, setList] = useState<Medication[]>([]);
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineDetailTarget | null>(null);
  const [search, setSearch] = useState("");
  const [prescriptionOpen, setPrescriptionOpen] = useState(false);
  const [prescriptionPreviewUrl, setPrescriptionPreviewUrl] = useState<string | null>(null);
  const [prescriptionFileName, setPrescriptionFileName] = useState("");
  const [prescriptionDraft, setPrescriptionDraft] = useState<PrescriptionDraft>({
    name: "",
    dose: "",
    frequency: "",
    notes: "",
  });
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

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("medications")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false });
    setList((data as Medication[]) ?? []);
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
    await supabase
      .from("medications")
      .update({ is_active: !m.is_active })
      .eq("id", m.id);
    await load();
  }

  function handlePrescriptionFile(file: File | null) {
    if (prescriptionPreviewUrl) URL.revokeObjectURL(prescriptionPreviewUrl);
    if (!file) {
      setPrescriptionPreviewUrl(null);
      setPrescriptionFileName("");
      return;
    }
    setPrescriptionPreviewUrl(URL.createObjectURL(file));
    setPrescriptionFileName(file.name);
  }

  async function addPrescriptionDraft(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !prescriptionDraft.name.trim()) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.from("medications").insert({
      family_member_id: activeMember.id,
      name: prescriptionDraft.name.trim(),
      dose: prescriptionDraft.dose.trim() || null,
      frequency: prescriptionDraft.frequency.trim() || null,
      purpose: null,
      prescribed_by: null,
      started_on: null,
      notes:
        prescriptionDraft.notes.trim() ||
        (prescriptionFileName ? `Entered manually from prescription photo: ${prescriptionFileName}` : null),
    });
    setPrescriptionDraft({ name: "", dose: "", frequency: "", notes: "" });
    setBusy(false);
    await load();
  }

  const selectedInfo = selectedMedicine ? getDemoMedicineInfo(selectedMedicine.name) : null;
  const trimmedSearch = search.trim();
  const normalizedSearch = normalizeMedicineName(trimmedSearch);
  const searchResults: SearchResult[] =
    normalizedSearch.length > 0
      ? [
          ...list
            .filter((m) => {
              const info = getDemoMedicineInfo(m.name);
              return (
                normalizeMedicineName(m.name).includes(normalizedSearch) ||
                normalizeMedicineName(info?.composition ?? "").includes(normalizedSearch)
              );
            })
            .map((m) => {
              const info = getDemoMedicineInfo(m.name);
              return {
                key: `saved-${m.id}`,
                name: m.name,
                composition: info?.composition ?? null,
                status: "Already saved",
                target: toDetailTarget(m),
              };
            }),
          ...Object.entries(DEMO_MEDICINE_INFO)
            .filter(([key, info]) => {
              const demoName = DEMO_MEDICINE_NAMES[key] ?? key;
              return (
                normalizeMedicineName(demoName).includes(normalizedSearch) ||
                normalizeMedicineName(info.composition).includes(normalizedSearch)
              );
            })
            .filter(([key]) => !list.some((m) => normalizeMedicineName(m.name).includes(key)))
            .map(([key, info]) => ({
              key: `demo-${key}`,
              name: DEMO_MEDICINE_NAMES[key] ?? key,
              composition: info.composition,
              status: "Demo educational info",
              target: toDemoTarget(key),
            })),
        ]
      : [];

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Cabinet"
        subtitle={`Current and past medicines for ${activeMember.full_name}. Always follow your doctor's advice on doses.`}
      />

      <section className="card max-w-2xl space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Prescription upload</h2>
            <p className="mt-1 text-sm text-slate-500">
              Capture or upload a prescription photo, then manually confirm each medicine before saving.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPrescriptionOpen((open) => !open)}
          >
            Upload prescription
          </button>
        </div>

        {prescriptionOpen && (
          <div className="space-y-4 rounded-xl border border-sand-200 bg-sand-50/40 p-3">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
              Please check carefully. Prescription photo extraction can be wrong. Automatic extraction coming soon.
            </div>
            <p className="text-xs text-slate-500">
              This photo stays on this screen only for preview in V1. It is not uploaded or stored yet.
            </p>
            <div>
              <label htmlFor="prescription-photo" className="label">
                Prescription photo
              </label>
              <input
                id="prescription-photo"
                className="input"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handlePrescriptionFile(e.target.files?.[0] ?? null)}
              />
              <p className="mt-2 text-xs text-slate-500">
                On mobile, you can take a photo or choose from gallery. Use fake/non-sensitive prescriptions for demo.
              </p>
            </div>

            {prescriptionPreviewUrl && (
              <div className="overflow-hidden rounded-xl border border-sand-200 bg-white">
                <img
                  src={prescriptionPreviewUrl}
                  alt="Prescription preview"
                  className="max-h-80 w-full object-contain"
                />
              </div>
            )}

            <form onSubmit={addPrescriptionDraft} className="space-y-3">
              <div className="grid gap-3 md:grid-cols-3">
                <div>
                  <label className="label">Medicine name *</label>
                  <input
                    className="input"
                    value={prescriptionDraft.name}
                    onChange={(e) =>
                      setPrescriptionDraft({ ...prescriptionDraft, name: e.target.value })
                    }
                    placeholder="Copy exactly from prescription"
                    required
                  />
                </div>
                <div>
                  <label className="label">Dosage</label>
                  <input
                    className="input"
                    value={prescriptionDraft.dose}
                    onChange={(e) =>
                      setPrescriptionDraft({ ...prescriptionDraft, dose: e.target.value })
                    }
                    placeholder="User-confirmed only"
                  />
                </div>
                <div>
                  <label className="label">Frequency</label>
                  <input
                    className="input"
                    value={prescriptionDraft.frequency}
                    onChange={(e) =>
                      setPrescriptionDraft({ ...prescriptionDraft, frequency: e.target.value })
                    }
                    placeholder="User-confirmed only"
                  />
                </div>
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  className="input min-h-[84px]"
                  value={prescriptionDraft.notes}
                  onChange={(e) =>
                    setPrescriptionDraft({ ...prescriptionDraft, notes: e.target.value })
                  }
                  placeholder="Optional: prescription date, doctor visit context, or anything to verify later"
                />
              </div>
              <button
                type="submit"
                className="btn-primary"
                disabled={busy || !prescriptionDraft.name.trim()}
              >
                {busy ? "Saving..." : "Add as medicine"}
              </button>
              <p className="text-xs text-slate-500">
                No prescription advice, medicine recommendation, dose correction, or automatic saving happens here.
              </p>
            </form>
          </div>
        )}
      </section>

      <section className="card max-w-2xl space-y-3">
        <div>
          <label htmlFor="medicine-search" className="label">Search medicines</label>
          <input
            id="medicine-search"
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine name"
          />
          <p className="mt-2 text-xs text-slate-500">
            Medicine search is for record keeping and education, not medicine recommendation.
          </p>
        </div>

        {trimmedSearch && (
          <div className="space-y-2">
            {searchResults.length === 0 ? (
              <p className="rounded-lg border border-sand-200 bg-sand-50 px-3 py-2 text-sm text-slate-600">
                Not found. You can still add it manually from your prescription.
              </p>
            ) : (
              searchResults.map((result) => (
                <button
                  key={result.key}
                  type="button"
                  onClick={() => setSelectedMedicine(result.target)}
                  className="w-full rounded-lg border border-sand-200 bg-white px-3 py-3 text-left transition hover:border-calm-200 hover:bg-calm-50/40 focus:outline-none focus:ring-2 focus:ring-calm-300"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-slate-900">{result.name}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        {result.composition ?? NOT_AVAILABLE}
                      </div>
                    </div>
                    <span className="rounded-full bg-sand-100 px-2 py-1 text-[11px] font-medium text-slate-600">
                      {result.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </section>

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="meds.name" /> *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Metformin"
              required
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.dose" /></label>
            <input
              className="input"
              value={form.dose}
              onChange={(e) => setForm({ ...form, dose: e.target.value })}
              placeholder="e.g. 500 mg"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.freq" /></label>
            <input
              className="input"
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              placeholder="e.g. twice a day after food"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="meds.purpose" /></label>
            <input
              className="input"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="e.g. blood sugar"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.prescribedBy" /></label>
            <input
              className="input"
              value={form.prescribed_by}
              onChange={(e) => setForm({ ...form, prescribed_by: e.target.value })}
              placeholder="Doctor / clinic"
            />
          </div>
          <div>
            <label className="label"><Bi k="meds.startedOn" /></label>
            <input
              className="input"
              type="date"
              value={form.started_on}
              onChange={(e) => setForm({ ...form, started_on: e.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Saving..." : "Add medicine"}
        </button>
      </form>

      <div className="space-y-3">
        {list.length === 0 && (
          <p className="text-sm text-slate-500">No medicines added yet.</p>
        )}
        {list.map((m) => (
          <div
            key={m.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedMedicine(toDetailTarget(m))}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSelectedMedicine(toDetailTarget(m));
              }
            }}
            className={`card cursor-pointer transition hover:-translate-y-0.5 hover:border-calm-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-calm-300 ${
              !m.is_active ? "opacity-60" : ""
            }`}
            aria-label={`Open details for ${m.name}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">
                  Medicine: {m.name} {m.dose && <span className="text-slate-500">- {m.dose}</span>}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {m.frequency && `${m.frequency} - `}
                  {m.purpose && `for ${m.purpose} - `}
                  {m.prescribed_by && `by ${m.prescribed_by}`}
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleActive(m);
                }}
                className={`text-xs rounded-full px-3 py-1 font-medium ${
                  m.is_active
                    ? "bg-calm-100 text-calm-800"
                    : "bg-sand-100 text-slate-500"
                }`}
              >
                {m.is_active ? "Active - mark as past" : "Past - mark active"}
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-400">Tap to view educational details</p>
          </div>
        ))}
      </div>

      {selectedMedicine && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-900/45 p-3 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="medicine-detail-title"
          onClick={() => setSelectedMedicine(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-sand-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-sand-200 bg-white/95 p-4 backdrop-blur">
              <div>
                <p className="text-xs font-medium text-calm-700">Medicine education</p>
                <h2 id="medicine-detail-title" className="text-xl font-bold text-slate-900">
                  {selectedMedicine.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedMedicine.sourceKind === "demo"
                    ? "Demo educational info"
                    : selectedMedicine.is_active
                      ? "Saved as active"
                      : "Saved as past medicine"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMedicine(null)}
                className="rounded-full border border-sand-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-sand-50"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 p-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-900">
                {MEDICINE_DISCLAIMER}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <DetailSection title="Saved dosage">
                  <TextOrNA value={selectedMedicine.dose} />
                </DetailSection>
                <DetailSection title="Saved frequency">
                  <TextOrNA value={selectedMedicine.frequency} />
                </DetailSection>
              </div>

              <DetailSection title="Salt / ingredient / composition">
                <TextOrNA value={selectedInfo?.composition} />
              </DetailSection>

              <DetailSection title="Common uses">
                <ListOrNA items={selectedInfo?.uses} />
              </DetailSection>

              <DetailSection title="Common side effects">
                <ListOrNA items={selectedInfo?.sideEffects} />
              </DetailSection>

              <DetailSection title="Precautions / warnings">
                <ListOrNA items={selectedInfo?.precautions} />
              </DetailSection>

              <div className="grid gap-3 sm:grid-cols-2">
                <DetailSection title="User-entered purpose">
                  <TextOrNA value={selectedMedicine.purpose} />
                </DetailSection>
                <DetailSection title="Prescribed by">
                  <TextOrNA value={selectedMedicine.prescribed_by} />
                </DetailSection>
              </div>

              <DetailSection title="Started on">
                <TextOrNA value={selectedMedicine.started_on} />
              </DetailSection>

              <DetailSection title="Notes">
                <TextOrNA value={selectedMedicine.notes} />
              </DetailSection>

              <DetailSection title="Source">
                {selectedInfo ? DEMO_SOURCE_LABEL : NOT_AVAILABLE}
              </DetailSection>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
