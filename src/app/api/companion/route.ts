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
// Gemini free-tier reality (learned in production 2026-07-10): a model can
// appear in ListModels yet still 404/429 on generateContent for a given key
// tier. So we don't bet on one model — we walk this ladder until one answers,
// then cache the winner for the life of the lambda instance.
const GEMINI_LADDER = [
  DEFAULT_GEMINI_MODEL,
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-flash-lite-latest",
];
const GEMINI_ATTEMPT_TIMEOUT_MS = 12_000; // fresh timer PER attempt — keeps a
// full 5-rung ladder walk inside Vercel's 60s function budget.
let cachedGeminiModel: string | null = null; // survives across warm invocations

// Allow the model-ladder walk enough wall-clock on Vercel.
export const maxDuration = 60;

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
  const isWisdomGuide = body?.guide?.toLowerCase().includes("ayurveda") === true;
  const guideContext = body?.guide
    ? `\n\nCONTEXT: The user chose the "${body.guide}" guide — keep your focus on that area while following every rule above.`
    : "";
  const wisdomContext = isWisdomGuide
    ? `\n\nWISDOM MODE: Lead with the Indian-tradition perspective rather than a general Health Companion answer. Use only these approved source families: Charaka Samhita, Patanjali Yoga Sutras, Bhagavad Gita, Swami Rama/Himalayan meditation tradition, and reviewed meditation-safety guides. If no verified match is available, say so briefly. Never invent or quote an unverified passage, chapter, verse or classical remedy.`
    : "";
  const system = `${COMPANION_SYSTEM_PROMPT}${guideContext}${wisdomContext}`;

  let replyText: string;
  try {
    let res: Response | null = null;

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
          // Generous budget: newer Gemini models spend "thinking" tokens out
          // of this same allowance before writing the visible answer. 350 was
          // starving them into empty replies; the system prompt still keeps
          // the visible answer short.
          maxOutputTokens: 1024,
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

      // Walk the model ladder: configured model first, then known-good
      // fallbacks. Each attempt gets its OWN AbortController + timer (a
      // shared timer let earlier attempts eat the later ones' time budget).
      // Retryable per rung: 404 (retired/tier-blocked), 429 (quota),
      // 5xx (Google free tier throws transient 'model overloaded' 503s —
      // treating those as fatal was showing users the offline banner),
      // timeouts, and 200-but-empty replies (safety-blocked or
      // thinking-token-starved). Only 400/401/403 stop the walk — those are
      // config problems the next rung won't fix.
      const ladder = [
        ...(cachedGeminiModel ? [cachedGeminiModel] : []),
        model,
        ...GEMINI_LADDER,
      ].filter((m, i, arr) => arr.indexOf(m) === i);
      let geminiText = "";
      let sawEmptyOkReply = false;
      for (const candidate of ladder) {
        const attemptController = new AbortController();
        const attemptTimer = setTimeout(
          () => attemptController.abort(),
          GEMINI_ATTEMPT_TIMEOUT_MS
        );
        let attempt: Response;
        try {
          attempt = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${candidate}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              signal: attemptController.signal,
              headers: { "Content-Type": "application/json" },
              body: geminiBody,
            }
          );
        } catch {
          clearTimeout(attemptTimer);
          console.warn(
            `[companion] gemini "${candidate}" timed out/errored — trying next model.`
          );
          continue;
        }
        clearTimeout(attemptTimer);
        if (!attempt.ok) {
          const errBody = await attempt.text().catch(() => "");
          console.warn(
            `[companion] gemini "${candidate}" failed (${attempt.status}): ${errBody.slice(0, 300)}`
          );
          if (attempt.status === 400 || attempt.status === 401 || attempt.status === 403) {
            break;
          }
          continue; // 404 / 429 / 5xx — next rung
        }
        const data = (await attempt.json().catch(() => null)) as any;
        const text =
          data?.candidates?.[0]?.content?.parts
            // p.thought === true marks internal reasoning tokens on newer
            // models — never show those to the user.
            ?.filter((p: any) => p.text && !p.thought)
            .map((p: any) => p.text)
            .join("\n")
            .trim() ?? "";
        if (text) {
          if (cachedGeminiModel !== candidate) {
            console.warn(`[companion] gemini model resolved to "${candidate}".`);
          }
          cachedGeminiModel = candidate;
          geminiText = text;
          break;
        }
        sawEmptyOkReply = true;
        console.warn(
          `[companion] gemini "${candidate}" returned empty (finishReason: ${
            data?.candidates?.[0]?.finishReason ?? "?"
          }, blockReason: ${data?.promptFeedback?.blockReason ?? "none"}) — trying next model.`
        );
      }
      if (!geminiText) {
        if (sawEmptyOkReply) {
          // The service is up but no model produced usable text for THIS
          // input — that's a rephrase situation, not an outage. Don't show
          // the offline banner for it.
          return NextResponse.json({
            reply:
              "Hmm, I couldn't put together a good answer for that one — could you say it a slightly different way? I'm listening.",
          });
        }
        console.warn(
          "[companion] all gemini models failed — falling back to scripted mode."
        );
        return NextResponse.json({ fallback: true });
      }
      replyText = geminiText;
    } else {
      // Default: Anthropic API
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), MODEL_TIMEOUT_MS);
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
      clearTimeout(timer);
      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        console.warn(
          `[companion] anthropic model call failed (${res.status}): ${errBody.slice(0, 500)} — falling back to scripted mode.`
        );
        return NextResponse.json({ fallback: true });
      }
      const data = (await res.json()) as any;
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
