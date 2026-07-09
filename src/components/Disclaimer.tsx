import { DISCLAIMER } from "@/lib/types";

export default function Disclaimer() {
  return (
    <p className="rounded-2xl border border-sand-200/80 bg-white/75 px-4 py-3 text-xs leading-relaxed text-slate-500 shadow-sm backdrop-blur">
      {DISCLAIMER}
    </p>
  );
}
