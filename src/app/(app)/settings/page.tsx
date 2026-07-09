"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PageHeader from "@/components/PageHeader";
import { DISCLAIMER } from "@/lib/types";
import { useSafetyT } from "@/lib/i18n";
import { resetWelcomeJourney } from "@/components/WelcomeJourney";

const CONSENT_ITEMS = [
  {
    type: "data_storage",
    label: "Store my family's health data",
    detail:
      "Health records, symptoms, medicines and lab values are saved securely to your private account.",
  },
  {
    type: "ai_council",
    label: "Allow the AI Council to read health entries",
    detail:
      "The council uses your entries to give general information and doctor-visit preparation. It never diagnoses.",
  },
  {
    type: "photo_storage",
    label: "Store symptom photos",
    detail: "Photos are kept in private storage that only your account can access.",
  },
  {
    type: "share_with_doctor",
    label: "Prepare summaries for sharing with doctors",
    detail:
      "Doctor-ready summaries are generated only when you choose, and you control who sees them.",
  },
];

export default function SettingsPage() {
  const st = useSafetyT();
  const router = useRouter();
  const [consents, setConsents] = useState<Record<string, boolean>>({});
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email ?? "");
      const { data } = await supabase
        .from("consents")
        .select("consent_type, granted")
        .eq("user_id", user.id);
      const map: Record<string, boolean> = {};
      (data ?? []).forEach((c: { consent_type: string; granted: boolean }) => {
        map[c.consent_type] = c.granted;
      });
      setConsents(map);
      setLoaded(true);
    })();
  }, []);

  async function toggle(type: string) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const next = !(consents[type] ?? false);
    setConsents({ ...consents, [type]: next });
    await supabase.from("consents").upsert(
      {
        user_id: user.id,
        consent_type: type,
        granted: next,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,consent_type" }
    );
    await supabase.from("audit_logs").insert({
      user_id: user.id,
      action: `consent.${next ? "grant" : "revoke"}`,
      entity: "consents",
      details: { consent_type: type },
    });
  }

  function replayTour() {
    resetWelcomeJourney();
    router.push("/dashboard");
    window.setTimeout(() => {
      window.dispatchEvent(new Event("hah:replay-welcome"));
    }, 250);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Consent"
        subtitle="You are in control of your family's data. Change these anytime."
      />

      <div className="card space-y-1">
        <h2 className="font-semibold text-calm-800">Account</h2>
        <p className="text-sm text-slate-600">Signed in as {email}</p>
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold text-calm-800">Consent choices</h2>
        {!loaded && <p className="text-sm text-slate-500">Loading…</p>}
        {loaded &&
          CONSENT_ITEMS.map((item) => (
            <div
              key={item.type}
              className="flex items-start justify-between gap-4 border-t border-sand-100 pt-4 first:border-0 first:pt-0"
            >
              <div>
                {/* ai_council is safety-tier consent text (SFX-04): translated
                    only after the founder approval gate; English otherwise. */}
                <div className="text-sm font-medium">
                  {item.type === "ai_council" ? st("consent.aiCouncilLabel") : item.label}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {item.type === "ai_council" ? st("consent.aiCouncilDetail") : item.detail}
                </div>
              </div>
              <button
                role="switch"
                aria-checked={consents[item.type] ?? false}
                onClick={() => toggle(item.type)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  consents[item.type] ? "bg-calm-600" : "bg-sand-200"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    consents[item.type] ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
      </div>

      <div className="card space-y-3">
        <h2 className="font-semibold text-calm-800">App tour</h2>
        <p className="text-sm leading-6 text-slate-600">
          Replay the welcome journey and guided dashboard tour on this device.
        </p>
        <button type="button" className="btn-secondary w-fit" onClick={replayTour}>
          Replay app tour
        </button>
      </div>

      <div className="card space-y-2">
        <h2 className="font-semibold text-calm-800">About this app</h2>
        <p className="text-sm text-slate-600 leading-relaxed">{DISCLAIMER}</p>
        <p className="text-sm text-slate-600 leading-relaxed">
          HealthAgent Hub India is built for Indian families: emergency numbers
          (112/108/104), Indian labs and units, and simple language. Your data
          stays in your private account and is protected by row-level security.
        </p>
        <p className="text-xs text-slate-400">
          POC version · Mock AI responses · Not for medical emergencies
        </p>
      </div>
    </div>
  );
}
