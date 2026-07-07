import { EMERGENCY_NUMBERS, MENTAL_HEALTH_HELPLINES } from "@/lib/emergency";

// Emergency banner (SFX-03: two variants).
// - "general": the original medical-emergency banner, unchanged.
// - "mental_health": gentler words, same full stop. Adds Tele-MANAS/KIRAN
//   alongside 112. Gentle NEVER means less urgent — the flow still stops,
//   and no companion/warm content is ever rendered near this component.
// The COMPANION IS SILENT on both variants — by architecture, not convention.

export default function EmergencyBanner({
  variant = "general",
}: {
  variant?: "general" | "mental_health";
}) {
  if (variant === "mental_health") {
    return (
      <div
        role="alert"
        className="rounded-2xl border-2 border-alert-strong bg-alert-soft p-5 space-y-3"
      >
        <h3 className="text-lg font-bold text-alert-strong">
          💛 You deserve support right now — please reach out
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed">
          What you wrote sounds heavy, and you should not carry it alone. Please
          talk to someone trained for exactly this, right now — the call is
          free, confidential, and they will not judge you. If there is any
          immediate danger, call 112 first.
        </p>
        <div className="flex flex-wrap gap-2">
          {MENTAL_HEALTH_HELPLINES.map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number}`}
              className="rounded-xl bg-alert-strong px-4 py-2 text-white font-semibold text-sm"
            >
              📞 {h.label}: {h.number === "18005990019" ? "1800-599-0019" : h.number}
            </a>
          ))}
          <a
            href="tel:112"
            className="rounded-xl border-2 border-alert-strong bg-white px-4 py-2 text-alert-strong font-semibold text-sm"
          >
            📞 Emergency: 112
          </a>
        </div>
        <p className="text-xs text-slate-500">
          The AI Council has been paused — this needs a human, and humans are
          available at these numbers day and night.
        </p>
      </div>
    );
  }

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
