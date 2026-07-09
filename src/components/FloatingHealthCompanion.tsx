"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
    <div className="no-print fixed bottom-5 right-4 z-[80] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6">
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
        className="group relative grid h-16 w-16 place-items-center rounded-full border border-white/80 bg-white shadow-[0_18px_45px_rgba(47,93,124,0.28)] ring-1 ring-calm-700/10 transition duration-200 ease-out hover:scale-105 hover:shadow-[0_22px_55px_rgba(47,93,124,0.34)] focus:outline-none focus:ring-4 focus:ring-calm-300/70 active:scale-95 sm:h-[72px] sm:w-[72px]"
        aria-label="Open Health Companion"
      >
        <span className="absolute inset-1 rounded-full bg-gradient-to-br from-white via-sand-50 to-calm-50" />
        <span className="absolute inset-0 rounded-full border border-white/70" />
        <Image
          src="/brand/logo-mark.svg"
          alt=""
          width={56}
          height={56}
          aria-hidden="true"
          className="relative h-12 w-12 rounded-full object-contain drop-shadow-sm sm:h-14 sm:w-14"
        />
        <span className="sr-only">Health Companion</span>
        <span className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full border border-sand-200 bg-white/95 px-3 py-1.5 text-xs font-medium text-slate-700 opacity-0 shadow-lg transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
          Health Companion
        </span>
      </button>
    </div>
  );
}
