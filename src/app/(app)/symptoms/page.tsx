"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import EmergencyBanner from "@/components/EmergencyBanner";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import { Symptom } from "@/lib/types";
import { companionEncouragement } from "@/lib/council/companion";
import { Bi } from "@/lib/i18n";
import SectionIcon from "@/components/SectionIcon";
import EmptyState from "@/components/EmptyState";

export default function SymptomsPage() {
  const { activeMember } = useMember();
  const [list, setList] = useState<Symptom[]>([]);
  const [emergency, setEmergency] = useState(false);
  const [emergencyVariant, setEmergencyVariant] = useState<"general" | "mental_health">("general");
  const [busy, setBusy] = useState(false);
  const [encouragement, setEncouragement] = useState<string | null>(null);
  // Founder feedback: photos are part of describing a symptom, not a separate
  // destination. Optional photo travels with the symptom entry; the old
  // /photos page remains as the gallery (linked below), out of the main nav.
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [form, setForm] = useState({
    description: "",
    body_area: "",
    severity: 3,
    started_at: "",
    duration_text: "",
    triggers: "",
    notes: "",
  });

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("symptoms")
      .select("*")
      .eq("family_member_id", activeMember.id)
      .order("created_at", { ascending: false });
    setList((data as Symptom[]) ?? []);
  }

  useEffect(() => {
    load();
    const raw = sessionStorage.getItem("healthagent.symptomDraft");
    if (raw) {
      try {
        const draft = JSON.parse(raw) as Partial<typeof form>;
        setForm((current) => ({
          ...current,
          description: draft.description ?? current.description,
          body_area: draft.body_area ?? current.body_area,
          severity: typeof draft.severity === "number" ? draft.severity : current.severity,
          duration_text: draft.duration_text ?? current.duration_text,
          triggers: draft.triggers ?? current.triggers,
          notes: draft.notes ?? current.notes,
        }));
      } catch {
        // Ignore malformed local drafts; the normal empty form remains usable.
      }
      sessionStorage.removeItem("healthagent.symptomDraft");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setBusy(true);

    const scanText = `${form.description} ${form.notes} ${form.triggers}`;
    const isEmergency = detectEmergency(scanText);
    setEmergency(isEmergency);
    setEmergencyVariant(isMentalHealthEmergency(scanText) ? "mental_health" : "general");

    const supabase = createClient();
    setPhotoError(null);
    const { data: inserted } = await supabase
      .from("symptoms")
      .insert({
        family_member_id: activeMember.id,
        description: form.description,
        body_area: form.body_area || null,
        severity: form.severity,
        started_at: form.started_at || null,
        duration_text: form.duration_text || null,
        triggers: form.triggers || null,
        notes: form.notes || null,
        is_emergency_flagged: isEmergency,
      })
      .select("id")
      .single();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user)
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action: "symptom.create",
        entity: "symptoms",
      });

    // Optional photo, linked to the symptom it describes. Same private
    // bucket and consent language as the gallery page — no AI ever looks
    // at these images.
    if (photoFile && photoConsent && user) {
      const path = `${user.id}/${activeMember.id}/${Date.now()}-${photoFile.name}`;
      const { error: upErr } = await supabase.storage
        .from("symptom-photos")
        .upload(path, photoFile);
      if (upErr) {
        setPhotoError(
          `The symptom was saved, but the photo upload failed: ${upErr.message}. You can retry from the photo gallery.`
        );
      } else {
        await supabase.from("symptom_photos").insert({
          family_member_id: activeMember.id,
          symptom_id: inserted?.id ?? null,
          file_path: path,
          caption: [form.body_area ? `[${form.body_area}]` : null, form.description]
            .filter(Boolean)
            .join(" "),
          taken_on: new Date().toISOString().slice(0, 10),
        });
        await supabase.from("audit_logs").insert({
          user_id: user.id,
          action: "photo.upload",
          entity: "symptom_photos",
        });
      }
    }

    setForm({
      description: "",
      body_area: "",
      severity: 3,
      started_at: "",
      duration_text: "",
      triggers: "",
      notes: "",
    });
    setPhotoFile(null);
    setPhotoConsent(false);
    setBusy(false);
    // Companion reinforcement — only for non-emergency saves. During an
    // emergency the banner speaks alone; warmth never dilutes urgency (M-014).
    setEncouragement(isEmergency ? null : companionEncouragement("symptom"));
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Symptom Tracker"
        subtitle={`Recording symptoms for ${activeMember.full_name}. Small details create big clarity for doctors.`}
        section="symptoms"
      />

      {emergency && <EmergencyBanner variant={emergencyVariant} />}

      {!emergency && encouragement && (
        <div className="card flex max-w-2xl items-start gap-3 border-calm-200 bg-calm-50/50 text-sm text-slate-700">
          🤗 {encouragement}
        </div>
      )}

      <form onSubmit={save} className="card max-w-2xl space-y-4">
        <div>
          <label className="label"><Bi k="symptoms.what" /> *</label>
          <input
            className="input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="e.g. Mild headache on the right side"
            required
          />
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label"><Bi k="symptoms.bodyArea" /></label>
            <input
              className="input"
              value={form.body_area}
              onChange={(e) => setForm({ ...form, body_area: e.target.value })}
              placeholder="e.g. Head"
            />
          </div>
          <div>
            <label className="label"><Bi k="symptoms.severity" />: {form.severity}/10</label>
            <input
              className="w-full accent-calm-600 mt-3"
              type="range"
              min={1}
              max={10}
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: +e.target.value })}
            />
          </div>
          <div>
            <label className="label"><Bi k="symptoms.started" /></label>
            <input
              className="input"
              type="date"
              value={form.started_at}
              onChange={(e) => setForm({ ...form, started_at: e.target.value })}
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label"><Bi k="symptoms.duration" /></label>
            <input
              className="input"
              value={form.duration_text}
              onChange={(e) =>
                setForm({ ...form, duration_text: e.target.value })
              }
              placeholder="e.g. 3 days, since morning"
            />
          </div>
          <div>
            <label className="label"><Bi k="symptoms.triggers" /></label>
            <input
              className="input"
              value={form.triggers}
              onChange={(e) => setForm({ ...form, triggers: e.target.value })}
              placeholder="e.g. after spicy food"
            />
          </div>
        </div>
        <div>
          <label className="label"><Bi k="symptoms.notes" /></label>
          <textarea
            className="input"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="rounded-2xl border border-sand-200 bg-sand-50/50 p-3 space-y-3">
          <label className="label">Photo of the symptom (optional)</label>
          <input
            className="input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-slate-500">
            On mobile you can take a photo directly. Dated photos help doctors
            see change over time — no AI ever looks at these images.
          </p>
          {photoFile && (
            <label className="flex items-start gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                className="mt-0.5 accent-calm-600"
                checked={photoConsent}
                onChange={(e) => setPhotoConsent(e.target.checked)}
              />
              <span>
                I agree to store this photo privately in {activeMember.full_name}
                &apos;s health record. Visible only to this account, deletable anytime.
              </span>
            </label>
          )}
        </div>
        {photoError && (
          <p className="text-sm text-alert-strong bg-alert-soft rounded-lg px-3 py-2">{photoError}</p>
        )}
        <button className="btn-primary" disabled={busy || (photoFile !== null && !photoConsent)}>
          {busy ? "Saving…" : "Save symptom"}
        </button>
        <p className="text-xs text-slate-500">
          Looking for older photos?{" "}
          <a href="/photos" className="font-semibold text-calm-700 underline">
            Open the photo gallery
          </a>
        </p>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold text-calm-800">History</h2>
        {list.length === 0 && (
          <p className="text-sm text-slate-500">No symptoms recorded yet.</p>
        )}
        {list.map((s) => (
          <div key={s.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">
                  {s.description}
                  {s.is_emergency_flagged && (
                    <span className="ml-2 text-xs text-alert-strong font-semibold">
                      ⚠ flagged urgent
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {s.body_area && `${s.body_area} · `}
                  Severity {s.severity ?? "—"}/10
                  {s.duration_text && ` · ${s.duration_text}`}
                  {s.started_at &&
                    ` · started ${new Date(s.started_at).toLocaleDateString("en-IN")}`}
                </div>
                {s.triggers && (
                  <div className="text-xs text-slate-500">Triggers: {s.triggers}</div>
                )}
                {s.notes && (
                  <div className="text-sm text-slate-600 mt-1">{s.notes}</div>
                )}
              </div>
              <div className="text-xs text-slate-400 whitespace-nowrap">
                {new Date(s.created_at).toLocaleDateString("en-IN")}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
