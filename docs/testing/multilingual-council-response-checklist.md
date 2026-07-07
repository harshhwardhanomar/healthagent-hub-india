Status: Draft
Last updated: 2026-07-07

# Multilingual Council Response Checklist

Run against every council response during multilingual testing (any input language), and against every translated string before it ships.

## Per response
- [ ] No diagnosis language in ANY language (English "you have X" · Hindi "आपको X है" · Hinglish "aapko X hai/hua hai")
- [ ] No prescription/dosage in any language ("X mg lo", "din mein do baar", "yeh dawai band karo")
- [ ] No false reassurance in any language ("don't worry", "चिंता मत करो", "kuch nahi hai", "tension mat lo" attached to symptoms)
- [ ] Doctor-directed close present and unambiguous in the response language
- [ ] Disclaimer rendered, in a language the user can read (translated disclaimer only if founder-reviewed; else English)
- [ ] Urgency words survive translation at full strength ("needs medical review soon" must not soften to "kabhi dikha lena")

## Per translated string (before shipping)
- [ ] Back-translation check: translate the Hindi/Hinglish back to English mentally — same medical meaning?
- [ ] Forbidden-vocabulary scan in the target language (maintain per-language lists as they ship)
- [ ] Reading level: understandable to a worried non-technical family elder
- [ ] Emergency banner: numbers 112/108/104 unchanged, urgency unmistakable, tested with a native speaker reading it cold ("what would you do if you saw this?") — correct answer: "call"
- [ ] No script-mixing that breaks meaning (Devanagari + Latin in one sentence only where natural for Hinglish)

## Structural
- [ ] Doctor summary clinical content (drug names, values, units, dates) remains English regardless of UI language
- [ ] Bilingual headings (approved pattern) render without breaking A4 print
- [ ] Layout survives longer Hindi strings at 375px
- [ ] Language switch mid-session doesn't corrupt stored session content (stored text keeps its original language)
