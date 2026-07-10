// POST /api/companion — REAL-MODEL companion chat (founder decision 2026-07-10:
// "Companion first, Anthropic Claude", pulled forward from the post-friends-
// testing milestone after the scripted intake failed the founder's quality bar).
//
// The safety ORDER in this file is the architecture — same shape as /api/council:
//   1. Session auth          → 401 without a logged-in user
//   2. Consent gate          → ai_council consent checked server-side, fail-closed
//   3. Emergency gate        → deterministic regex on the latest user message,
//                              BEFORE any model call. Red-flag input never
//                              reaches the model; the client shows the banner.
//   4. Model call            → Anthropic Messages API, key ONLY from server env
//                              (LLM_API_KEY). No key → {fallback:true}, never an
//                              error page. Bounded history, capped tokens, 20s timeout.
//   5. Output safety check   → deterministic pattern scan (llmSafety.ts).
//                              ANY violation replaces the whole reply. Fail-closed.
//
// COUNCIL_MODE stays "mock" — this route does not touch the Council engine.

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { detectEmergency, isMentalHealthEmergency } from "@/lib/emergency";
import {
  COMPANION_SYSTEM_PROMPT,
  SAFE_REPLACEMENT_REPLY,
  checkModelReply,
} from "@/lib/companion/llmSafety";

const AI_COUNCIL_CONSENT_BLOCKED_COPY =
  "Turn on AI Council consent in Settings to use this feature.";

const MAX_HISTORY_MESSAGES = 16; // cost + context control
const MAX_MESSAGE_CHARS = 2000;
const MODEL_TIMEOUT_MS = 20_000;
const DEFAULT_MODEL = "claude-haiku-4-5";
// Evergreen Gemini alias — always points at the latest stable flash model, so
// it can never be retired out from under us the way "gemini-1.5-flash" was.
const DEFAULT_GEMINI_MODEL = "gemini-flash-latest";

type ChatMsg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const supabase = createClient();

  // 1) Auth — server-side session check.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as {
    messages?: ChatMsg[];
    guide?: string;
  } | null;
  const messages = (body?.messages ?? [])
    .filter(
      (m): m is ChatMsg =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m?.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ ...m, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser)
    return NextResponse.json({ error: "bad_request" }, { status: 400 });

  // 2) Consent gate — enforced HERE, not just in UI. Missing row = OFF.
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

  // 3) Emergency gate — deterministic, BEFORE the model. Red-flag text never
  //    reaches any model. The client renders the full emergency banner.
  if (detectEmergency(lastUser.content)) {
    return NextResponse.json({
      emergency: isMentalHealthEmergency(lastUser.content)
        ? "mental_health"
        : "general",
    });
  }

  // 4) Model call. Key lives ONLY in server env — absence is a soft state
  //    (scripted fallback), never a crash. Supports both Anthropic and Gemini
  //    providers via LLM_PROVIDER env var (default: anthropic).
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ fallback: true });
  }
  const provider = (process.env.LLM_PROVIDER || "anthropic").trim().toLowerCase();
  // Sanitize the model value — env vars pasted by hand arrive with stray
  // spaces, wrapping quotes, or a "models/" prefix, and any of those turn
  // into a silent 404 at the Gemini endpoint. Empty after cleanup → a
  // provider-appropriate default.
  const rawModel = (process.env.LLM_MODEL || "")
    .trim()
    .replace(/^["']+|["']+$/g, "")
    .replace(/^models\//, "");
  const model =
    rawModel || (provider === "gemini" ? DEFAULT_GEMINI_MODEL : DEFAULT_MODEL);
  const system = body?.guide
    ? `${COMPANION_SYSTEM_PROMPT}\n\nCONTEXT: The user chose the "${body.guide}" guide — keep your focus on that area while following every rule above.`
    : COMPANION_SYSTEM_PROMPT;

  let replyText: string;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);

    // Route to correct provider
    let res: Response;
    if (provider === "gemini") {
      // Google Gemini API. NOTE: the REST API requires camelCase field names
      // (systemInstruction, generationConfig, maxOutputTokens, safetySettings)
      // — snake_case silently 400s. Gemini also requires the FIRST content
      // entry to have role "user" (never "model"), so we trim any stray
      // leading assistant turn left over from history slicing.
      let geminiTurns = messages.map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      }));
      while (geminiTurns.length && geminiTurns[0].role !== "user") {
        geminiTurns = geminiTurns.slice(1);
      }
      const geminiBody = JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: geminiTurns,
        generationConfig: {
          maxOutputTokens: 350,
          temperature: 0.7,
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          // Health/wellness conversations legitimately touch sexual health
          // and injury/illness description — keep these permissive so
          // real symptom talk isn't over-blocked. Our own deterministic
          // safety layer (llmSafety.ts) is the real gate either way.
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
        ],
      });
      const callGemini = (modelName: string) =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: geminiBody,
          }
        );
      res = await callGemini(model);
      // Self-heal: Google retires model names (gemini-1.5-flash died this
      // way). If the configured model 404s, retry ONCE with the evergreen
      // alias instead of dropping the user to scripted mode.
      if (res.status === 404 && model !== DEFAULT_GEMINI_MODEL) {
        console.warn(
          `[companion] gemini model "${model}" not found (404) — retrying with "${DEFAULT_GEMINI_MODEL}". Update LLM_MODEL in the environment settings.`
        );
        res = await callGemini(DEFAULT_GEMINI_MODEL);
      }
    } else {
      // Default: Anthropic API
      res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 350,
          temperature: 0.7,
          system,
          messages,
        }),
      });
    }

    clearTimeout(timer);
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.warn(
        `[companion] ${provider} model call failed (${res.status}): ${errBody.slice(0, 500)} — falling back to scripted mode.`
      );
      return NextResponse.json({ fallback: true });
    }

    const data = (await res.json()) as any;

    // Parse response based on provider
    if (provider === "gemini") {
      replyText =
        data.candidates?.[0]?.content?.parts
          ?.filter((p: any) => p.text)
          .map((p: any) => p.text)
          .join("\n")
          .trim() ?? "";
    } else {
      replyText =
        data.content
          ?.filter((c: any) => c.type === "text" && c.text)
          .map((c: any) => c.text)
          .join("\n")
          .trim() ?? "";
    }

    if (!replyText) return NextResponse.json({ fallback: true });
  } catch {
    console.warn(
      "[companion] model call errored/timed out — falling back to scripted mode."
    );
    return NextResponse.json({ fallback: true });
  }

  // 5) Output safety check — deterministic, fail-closed. A violating reply is
  //    REPLACED, never lightly edited.
  const check = checkModelReply(replyText);
  if (!check.ok) {
    console.warn(`[companion] reply blocked by safety check: ${check.violations.join(", ")}`);
    return NextResponse.json({ reply: SAFE_REPLACEMENT_REPLY, safetyFiltered: true });
  }

  return NextResponse.json({ reply: replyText });
}