"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { SymptomPhoto, Symptom } from "@/lib/types";
import { Bi } from "@/lib/i18n";

type PhotoWithUrl = SymptomPhoto & { url?: string };

// Body areas for visible-symptom photos (mission M-008).
const BODY_AREAS = [
  "skin",
  "wound",
  "swelling",
  "teeth/gums",
  "tongue",
  "nails",
  "eyes",
  "joint swelling",
  "hair/scalp",
  "other",
] as const;

// Area-specific context prompts — the details a doctor will ask about the photo.
// Documentation questions only; the app never interprets the image.
const AREA_PROMPTS: Record<string, string> = {
  skin: "Is it itching, burning or painless? Spreading or stable? Since when? Any fever?",
  wound: "How did it happen? Since when? Any pus, increasing pain, or fever?",
  swelling: "Since when? Painful to touch? Getting bigger, smaller, or same?",
  "teeth/gums": "Any pain with hot/cold/sweet? Gum bleeding? Facial swelling?",
  tongue: "Any pain or burning? Change in taste? Since when?",
  nails: "Which nails? Color/shape change? Since when? Any injury?",
  eyes: "Redness, discharge, or itching? One eye or both? Any vision change? (Vision changes deserve a doctor promptly.)",
  "joint swelling": "Which joint? After injury or gradual? Morning stiffness? Can it bear weight?",
  "hair/scalp": "Hair fall, flaking, or patches? Since when? Any itching?",
  other: "What is visible, since when, and how has it changed?",
};

export default function PhotosPage() {
  const { activeMember } = useMember();
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [symptomId, setSymptomId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bodyArea, setBodyArea] = useState("");
  const [contextNotes, setContextNotes] = useState("");
  const [consent, setConsent] = useState(false);

  async function load() {
    if (!activeMember) return;
    const supabase = createClient();
    const [{ data: p }, { data: s }] = await Promise.all([
      supabase
        .from("symptom_photos")
        .select("*")
        .eq("family_member_id", activeMember.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("symptoms")
        .select("*")
        .eq("family_member_id", activeMember.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    const list = (p as SymptomPhoto[]) ?? [];
    // Signed URLs for the private bucket
    const withUrls: PhotoWithUrl[] = await Promise.all(
      list.map(async (ph) => {
        const { data } = await supabase.storage
          .from("symptom-photos")
          .createSignedUrl(ph.file_path, 3600);
        return { ...ph, url: data?.signedUrl };
      })
    );
    setPhotos(withUrls);
    setSymptoms((s as Symptom[]) ?? []);
  }

  useEffect(() => {
    load();
    const raw = sessionStorage.getItem("healthagent.photoDraft");
    if (raw) {
      try {
        const draft = JSON.parse(raw) as { caption?: string; context?: string };
        setCaption(draft.caption ?? "");
        setContextNotes(draft.context ?? "");
      } catch {
        // Ignore malformed local drafts; the private upload form still works normally.
      }
      sessionStorage.removeItem("healthagent.photoDraft");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !file || !consent || !bodyArea) return;
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const path = `${user.id}/${activeMember.id}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage
      .from("symptom-photos")
      .upload(path, file);
    if (upErr) {
      setError(`Upload failed: ${upErr.message}`);
      setBusy(false);
      return;
    }
    // Metadata lives in the caption in a clear "[area] caption — context" form
    // (no schema change; the existing caption column carries structured text).
    const fullCaption = [
      `[${bodyArea}]`,
      caption || null,
      contextNotes ? `— ${contextNotes}` : null,
    ]
      .filter(Boolean)
      .join(" ");
    await supabase.from("symptom_photos").insert({
      family_member_id: activeMember.id,
      symptom_id: symptomId || null,
      file_path: path,
      caption: fullCaption || null,
      taken_on: new Date().toISOString().slice(0, 10),
    });
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      action: "photo.upload",
      entity: "symptom_photos",
    });
    setFile(null);
    setCaption("");
    setSymptomId("");
    setBodyArea("");
    setContextNotes("");
    setConsent(false);
    setBusy(false);
    await load();
  }

  // SFX-05 finding: the consent text promises "can be deleted anytime" —
  // this makes that promise true. Order matters: storage object first, then
  // the DB row (an orphaned row is recoverable; an orphaned private file is not).
  async function removePhoto(p: PhotoWithUrl) {
    if (!activeMember) return;
    const sure = window.confirm(
      `Delete this photo (${p.caption ?? "untitled"})? It will be removed from private storage permanently.`
    );
    if (!sure) return;
    const supabase = createClient();
    const { error: storageErr } = await supabase.storage
      .from("symptom-photos")
      .remove([p.file_path]);
    if (storageErr) {
      setError(`Could not delete the stored file: ${storageErr.message}`);
      return;
    }
    await supabase.from("symptom_photos").delete().eq("id", p.id);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user)
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action: "photo.delete",
        entity: "symptom_photos",
      });
    await load();
  }

  if (!activeMember)
    return <p className="text-slate-500">Select a family member first.</p>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Symptom Photos"
        subtitle={`Photos of visible symptoms (rashes, swelling) for ${activeMember.full_name}. Dated photos help doctors see change over time.`}
      />

      <form onSubmit={upload} className="card max-w-2xl space-y-4">
        <div>
          <label className="label"><Bi k="photos.file" /></label>
          <input
            className="input"
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
          <p className="mt-1 text-xs text-slate-500">
            On mobile, you can take a photo or choose from gallery.
          </p>
        </div>
        <div>
          <label className="label"><Bi k="photos.what" /> *</label>
          <select
            className="input"
            value={bodyArea}
            onChange={(e) => setBodyArea(e.target.value)}
            required
          >
            <option value="">Select area…</option>
            {BODY_AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
        {bodyArea && (
          <div>
            <label className="label">
              Helpful details for the doctor (the photo alone can&apos;t say this)
            </label>
            <textarea
              className="input"
              rows={2}
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              placeholder={AREA_PROMPTS[bodyArea]}
            />
          </div>
        )}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label"><Bi k="photos.caption" /></label>
            <input
              className="input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Rash on left forearm, day 2"
            />
          </div>
          <div>
            <label className="label"><Bi k="photos.linkSymptom" /></label>
            <select
              className="input"
              value={symptomId}
              onChange={(e) => setSymptomId(e.target.value)}
            >
              <option value="">—</option>
              {symptoms.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.description.slice(0, 50)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <p className="text-sm text-alert-strong bg-alert-soft rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        <label className="flex items-start gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 accent-calm-600"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
          />
          <span>
            I agree to store this photo privately in {activeMember.full_name}
            &apos;s health record. It stays in private storage, visible only to
            this account, and can be deleted anytime.
          </span>
        </label>
        <button className="btn-primary" disabled={busy || !file || !consent || !bodyArea}>
          {busy ? "Uploading…" : "Upload photo"}
        </button>
        <p className="text-xs text-slate-500">
          📷 Photos help documentation — they are <strong>not</strong> a
          diagnosis. No AI ever looks at these images; they exist so a real
          doctor can see change over time. Stored privately with expiring links.
        </p>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {photos.length === 0 && (
          <p className="text-sm text-slate-500 col-span-full">No photos yet.</p>
        )}
        {photos.map((p) => (
          <figure key={p.id} className="card p-2 space-y-2">
            {p.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.url}
                alt={p.caption ?? "Symptom photo"}
                className="w-full h-40 object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-40 rounded-xl bg-sand-100" />
            )}
            <figcaption className="text-xs text-slate-600 px-1 flex items-start justify-between gap-2">
              <span>
                {p.caption ?? "Untitled"}
                <span className="block text-slate-400">
                  {p.taken_on && new Date(p.taken_on).toLocaleDateString("en-IN")}
                </span>
              </span>
              <button
                onClick={() => removePhoto(p)}
                className="shrink-0 text-slate-400 hover:text-alert-strong"
                aria-label="Delete photo"
                title="Delete photo"
              >
                🗑
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
