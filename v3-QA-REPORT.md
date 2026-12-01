# Whizza v3 — "The Clarity Atlas" — QA Report

**File:** `public/v3.html` (+ `public/assets/v3.js`) · served at `/v3` (Vercel cleanUrls)
**Concept:** The Clarity Atlas — editorial minimalism + tactile surfaces + the Case Map as the signature spatial element.
**Scope:** New design exploration. The live site (`index.html`) and the earlier `v2.html` are **untouched** — nothing was lost.

---

## What was built (per the Clarity Atlas spec)

- **Palette:** Forest Ink `#123B37`, Jade `#176B63`, Warm Chalk `#F7F5EF`, Sea Glass, Stone, Muted Sage, Amber, Clay — with the documented semantic status pairs (Supported / Needs attention / Conflicting / Not verified / Information).
- **Typography:** Newsreader (editorial display) + Manrope (body/UI), loaded WOFF2 from Google Fonts with `display=swap`.
- **Proofline motif:** connected points + a gently curved line with an open endpoint, used in the logo mark, hero/final-CTA backgrounds, and the "problem" / "how it works" connectors. **No** planes, flags, globes, stamps, compasses, or approval checkmarks.
- **Sections:** Nav → Hero (Forest, Case Map preview) → "An application is more than documents" (Proofline blocks) → Three journeys (Pause / Clarify / Prepare) → How it works (4 steps) → **Interactive Case Map** (signature) → Evidence intelligence (bento) → For Agencies (dark forest) → Trust & transparency → FAQ → Final CTA → Footer with disclaimer.
- **Responsible messaging:** "No approval guarantees", "preparation recommendations, not approval predictions", "decisions stay with authorities", verification/jurisdiction caveats. No prohibited claims.

## Tests performed & results

| Test | Method | Result |
|---|---|---|
| JS syntax | `node --check assets/v3.js` | ✅ Pass |
| Inline-script policy (CSP: `script-src 'self'`) | `check-inline-scripts.mjs` | ✅ 0 inline scripts (JS is external) |
| Runtime errors | headless Chrome console during load | ✅ None |
| Horizontal overflow | scrollWidth vs clientWidth at 1920/1440/1280/1024/768/430/390/360 | ✅ 0px at every width **after fix** |
| Case Map interaction | click node → detail panel + `aria-pressed` | ✅ Travel→"Clarify" detail, pressed toggles correctly |
| Accessibility basics | DOM audit | ✅ 1×`<h1>`, `lang="en"`, no `<img>` missing alt, no unlabeled buttons, decorative SVGs `aria-hidden`, skip link, visible `:focus-visible` rings, Case Map has `sr-only` list alternative |
| Reduced motion | `prefers-reduced-motion` guard | ✅ reveal/scroll-smooth disabled |
| Fonts URL | HTTP check | ✅ 200 |

## Issues identified & fixed

1. **360px horizontal overflow (12px).** Cause: on mobile the burger showed but the full `.nav-cta` (Log in + Start Assessment) remained in the bar, exceeding the viewport. **Fix:** `.nav-cta { display:none }` at ≤1000px — those links live in the mobile menu. **Re-verified:** 0px overflow at 360/390/768.

## Remaining limitations / not in scope

- Static marketing page (vanilla HTML/CSS/JS) — not the spec's suggested Next.js/Tailwind/Framer stack. It's a self-contained exploration to evaluate the direction; a framework port would follow if adopted.
- Case Map uses representative sample data (not wired to the live engine/API), matching "controlled prototype" guidance.
- CTAs point to existing routes (`/portal`, `/survey`) and in-page anchors; a dedicated assessment-onboarding flow isn't built here.
- Not yet run through automated Lighthouse/axe or real-device/cross-browser matrix; screenshot QA covered Chromium headless at the listed widths only.
- Content carried forward is the current site's substance (readiness check, Case Map, evidence intelligence, agencies, trust, FAQ) adapted to the new narrative; some current-site sections (destinations/inspiration, corporate/mobility, Journiq persona) are not yet represented in v3.

## How to view

```bash
cd public-website && npx -y serve public -l 8799   # then open http://localhost:8799/v3
```
