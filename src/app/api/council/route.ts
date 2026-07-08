// Secure LLM API route — the SINGLE future door for real model calls
// (missions M-016/M-018 architecture, mock placeholder for now).
//
// Order inside this route is the safety architecture, not implementation detail:
//   1. Session auth        → 401 without a logged-in user
//   2. Consent gate        → ai_council consent checked server-side
//   3. Emergency gate      → red-flag input NEVER reaches any model
//   4. Engine              → COUNCIL_MODE=mock (default) runs the rule-based
//                            council; "real" is NOT implemented yet and fails
//                            closed to mock behavior
//   5. Output safety gate  → the engine's Quality Checker runs on every output
//
// The LLM API key (when one exists) lives ONLY in server env (LLM_API_KEY) —
// never NEXT_PUBLIC_*, never in any client bundle, never sent to the browser.
// Connecting a real provider later: docs/coder/llm-connection-guide.md

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { detectEmergency } from "@/lib/emergency";
import { runCouncil } from "@/lib/council/engine";

const AI_COUNCIL_CONSENT_BLOCKED_COPY =
  "To use Health Companion / AI Council, please turn on AI Council consent in Settings.";

export async function POST(req: Request) {
  const supabase = createClient();

  // 1) Auth — server-side session check.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    memberId?: string;
    question?: string;
    ageYears?: number | null;
  } | null;
  if (!body?.memberId || !body?.question?.trim())
    return NextResponse.json({ error: "bad_request" }, { status: 400 });

  // 2) Consent gate — enforced HERE, not just in UI.
  const { data: consent } = await supabase
    .from("consents")
    .select("granted")
    .eq("user_id", user.id)
    .eq("consent_type", "ai_council")
    .maybeSingle();
  if (consent?.granted !== true)
    return NextResponse.json(
      { error: "consent_required", message: AI_COUNCIL_CONSENT_BLOCKED_COPY },
      { status: 403 }
    );

  // 3) Emergency gate — before ANY engine/model work. No exceptions, ever.
  if (detectEmergency(body.question)) {
    await supabase.from("council_sessions").insert({
      family_member_id: body.memberId,
      user_question: body.question,
      status: "stopped_emergency",
    });
    return NextResponse.json({
      status: "stopped_emergency",
      emergency: {
        numbers: ["112 (national emergency)", "108 (ambulance)", "104 (health helpline)"],
        message:
          "Some of what you described may need urgent medical attention. Please contact emergency services now. This app cannot help in an emergency.",
      },
    });
  }

  // 4) Engine. COUNCIL_MODE=mock is the default and, until the real
  //    integration mission (M-017) ships, the ONLY implemented mode.
  const mode = process.env.COUNCIL_MODE === "real" ? "real" : "mock";
  if (mode === "real") {
    // Placeholder — fail closed to mock. When implemented, the real call:
    //  - uses process.env.LLM_API_KEY (server-only; absence = hard error)
    //  - sends the MINIMUM member context, assembled server-side from the DB
    //  - stores raw outputs before validation, logs token counts (never content)
    console.warn("[council] COUNCIL_MODE=real requested but not implemented — running mock (fail-closed).");
  }
  const result = runCouncil({
    question: body.question,
    ageYears: body.ageYears ?? null,
  });

  // 5) Output safety gate — runCouncil's Quality Checker already ran; assert it.
  if (!result.qualityCheck) {
    return NextResponse.json({ error: "safety_gate_missing" }, { status: 500 });
  }

  return NextResponse.json(result);
}
