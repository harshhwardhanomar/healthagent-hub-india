"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const CONSENT_BLOCKED_COPY =
  "To use Health Companion / AI Council, please turn on AI Council consent in Settings.";

export default function FloatingHealthCompanion() {
  const pathname = usePathname();
  const router = useRouter();
  const [consented, setConsented] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadConsent() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) setConsented(false);
        return;
      }
      const { data } = await supabase
        .from("consents")
        .select("granted")
        .eq("user_id", user.id)
        .eq("consent_type", "ai_council")
        .maybeSingle();
      if (!cancelled) setConsented(data?.granted === true);
    }
    loadConsent();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  function handleOpen() {
    if (consented === true) {
      router.push("/companion");
      return;
    }
    setOpen(true);
  }

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {open && consented !== true && (
        <div className="w-72 rounded-lg border border-amber-200 bg-white p-3 text-sm shadow-lg">
          <p className="font-medium text-amber-800">{CONSENT_BLOCKED_COPY}</p>
          <p className="mt-2 text-xs text-slate-500">
            Not for emergencies. For severe symptoms call 112/108.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="rounded-lg bg-calm-700 px-3 py-1.5 text-xs font-medium text-white"
              onClick={() => router.push("/settings")}
            >
              Open Settings
            </button>
            <button
              type="button"
              className="rounded-lg border border-sand-200 px-3 py-1.5 text-xs font-medium text-slate-600"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleOpen}
        className="rounded-full bg-calm-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-calm-800 focus:outline-none focus:ring-2 focus:ring-calm-400 focus:ring-offset-2"
        aria-label="Health Companion"
      >
        Health Companion
      </button>
      <p className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-medium text-slate-600 shadow-sm">
        Not for emergencies. For severe symptoms call 112/108.
      </p>
    </div>
  );
}
