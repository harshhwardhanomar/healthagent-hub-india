Status: Draft
Last updated: 2026-07-07

# Synthetic Test Data Plan

**Why synthetic data:** the app must be tested hard — summaries, timeline, council routing, recommendations, safety gates, multilingual UX — without ever touching real family health data during testing or demos. Synthetic data is **clearly fake by design**: every name starts with "Demo", no Aadhaar, no phone numbers, no real addresses (city/state only), and clinical values are plausible-but-invented.

## The system

- **`synthetic-personas.md`** — 10 fictional family members covering the app's main clinical and product surfaces, each with expected app behavior (recommendation, discovery questions, summary highlights, safety triggers).
- **`synthetic-scenarios.md`** — test flows that combine personas with actions (council questions, emergency phrases, print runs, language switches).
- **`supabase/synthetic_seed.sql`** — loads the personas into a **dev/test project or a dedicated test account**, following the same pattern as `seed.sql` (replace `YOUR_USER_ID`).
- **`synthetic-data-qa-checklist.md`** — verification that the loaded data drives the expected behavior.

## Rules

1. Synthetic data lives in a **separate account** (or separate Supabase project) from the family's real data — never mixed. RLS keeps them isolated even in one project.
2. Demos and screenshots use synthetic personas only.
3. No real LLM calls in testing (council is rule-based; `COUNCIL_MODE=mock`).
4. Photo workflow is tested manually with founder-taken neutral test photos (e.g., a pen mark on skin) — the SQL deliberately inserts **no photo rows** (dangling storage paths would render broken images).
5. Emergency phrases are typed live during tests, then the test entries deleted — keeping seeded data clean of red-flag noise.

## Coverage map (persona → what it exercises)

Diabetes+BP+knee (multi-condition routing, trends) · thyroid+cycle (endocrine + gynecology, TSH "insufficient data" rule) · elderly breathlessness (medication lists, urgency framing, near-red-flag care) · child fever+rash (pediatric routing, guardian framing) · teen anxiety/sleep (sensitive/psychology routing, tone) · skin rash (dermatology + photo workflow) · dental (dentist routing) · digestive (gastro) · kidney labs (nephrology, out-of-range labs) · fitness user (lifestyle-heavy, wearable-style logs).
