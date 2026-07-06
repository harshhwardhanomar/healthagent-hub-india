"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useMember } from "@/components/MemberContext";
import PageHeader from "@/components/PageHeader";

const COLORS = ["#328d8f", "#8f5a32", "#5a328f", "#32668f", "#8f3260", "#4f8f32"];

export default function MembersPage() {
  const router = useRouter();
  const { members, activeMember, setActiveMember, refreshMembers, loading } =
    useMember();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("self");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [busy, setBusy] = useState(false);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("family_members").insert({
      user_id: user.id,
      full_name: name,
      relationship,
      date_of_birth: dob || null,
      gender: gender || null,
      avatar_color: COLORS[members.length % COLORS.length],
    });
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      action: "family_member.create",
      entity: "family_members",
    });
    setName("");
    setDob("");
    setShowForm(false);
    setBusy(false);
    await refreshMembers();
  }

  function choose(m: (typeof members)[number]) {
    setActiveMember(m);
    router.push("/dashboard");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Who are we caring for today?"
        subtitle="Select a family member, or add someone new."
      />

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {members.map((m) => (
            <button
              key={m.id}
              onClick={() => choose(m)}
              className={`card text-center hover:shadow-md transition-shadow ${
                activeMember?.id === m.id ? "ring-2 ring-calm-400" : ""
              }`}
            >
              <span
                className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full text-xl text-white font-semibold"
                style={{ backgroundColor: m.avatar_color ?? "#4aa8aa" }}
              >
                {m.full_name.charAt(0)}
              </span>
              <div className="font-medium">{m.full_name}</div>
              <div className="text-xs text-slate-500 capitalize">
                {m.relationship}
              </div>
            </button>
          ))}
          <button
            onClick={() => setShowForm(true)}
            className="card border-dashed text-slate-500 hover:text-calm-700 hover:border-calm-300"
          >
            <div className="text-3xl mb-2">＋</div>
            Add family member
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={addMember} className="card max-w-md space-y-4">
          <h2 className="font-semibold text-calm-800">New family member</h2>
          <div>
            <label className="label">Full name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Relationship</label>
            <select
              className="input"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
            >
              <option value="self">Self</option>
              <option value="spouse">Spouse</option>
              <option value="child">Child</option>
              <option value="mother">Mother</option>
              <option value="father">Father</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date of birth</label>
              <input
                className="input"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Gender</label>
              <select
                className="input"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">—</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" disabled={busy}>
              {busy ? "Saving…" : "Add member"}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
