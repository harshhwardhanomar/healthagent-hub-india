import { EMERGENCY_NUMBERS } from "@/lib/emergency";

export default function EmergencyBanner() {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-alert-strong bg-alert-soft p-5 space-y-3"
    >
      <h3 className="text-lg font-bold text-alert-strong">
        ⚠️ This may need urgent medical attention
      </h3>
      <p className="text-sm text-slate-700 leading-relaxed">
        The symptoms described could be serious. Please do not wait for app
        guidance. Contact a doctor or emergency services right now, or go to
        the nearest hospital emergency department.
      </p>
      <div className="flex flex-wrap gap-2">
        {EMERGENCY_NUMBERS.map((e) => (
          <a
            key={e.number}
            href={`tel:${e.number}`}
            className="rounded-xl bg-alert-strong px-4 py-2 text-white font-semibold text-sm"
          >
            📞 {e.label}: {e.number}
          </a>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        The AI Council has been paused for this question for your safety.
      </p>
    </div>
  );
}
