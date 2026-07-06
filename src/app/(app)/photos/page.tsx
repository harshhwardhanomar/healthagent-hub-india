"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";
import { SymptomPhoto, Symptom } from "@/lib/types";

type PhotoWithUrl = SymptomPhoto & { url?: string };

export default function PhotosPage() {
  const { activeMember } = useMember();
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [symptomId, setSymptomId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMember]);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !file) return;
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
    await supabase.from("symptom_photos").insert({
      family_member_id: activeMember.id,
      symptom_id: symptomId || null,
      file_path: path,
      caption: caption || null,
    });
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      action: "photo.upload",
      entity: "symptom_photos",
    });
    setFile(null);
    setCaption("");
    setSymptomId("");
    setBusy(false);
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
          <label className="label">Photo (JPG/PNG)</label>
          <input
            className="input"
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Caption</label>
            <input
              className="input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Rash on left forearm, day 2"
            />
          </div>
          <div>
            <label className="label">Link to a symptom (optional)</label>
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
        <button className="btn-primary" disabled={busy || !file}>
          {busy ? "Uploading…" : "Upload photo"}
        </button>
        <p className="text-xs text-slate-500">
          Photos are stored privately — only your account can view them.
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
            <figcaption className="text-xs text-slate-600 px-1">
              {p.caption ?? "Untitled"}
              <span className="block text-slate-400">
                {p.taken_on && new Date(p.taken_on).toLocaleDateString("en-IN")}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
