# Whizza v1 (live `index.html`) — Website Audit

**Audited:** current `public-website/public/index.html` + `assets/home*.css/js`.
**Method:** headless-Chrome metric sweep (8 viewports), DOM/a11y/SEO inspection, asset-weight review, and a section-by-section walk-through.
**Scoring:** 🟢 strength · 🟡 improve · 🔴 fix.

---

## Snapshot (measured)

| Metric | Value | Note |
|---|---|---|
| Page height (desktop) | **23,175px** (~18 screens) | Very long — 24 `<section>`s |
| Headings | 1×`<h1>`, 21×`<h2>` | Good single-h1; many sections |
| Horizontal overflow | 0px at 390–1920; **3px at 360** | Essentially clean; one tiny fix |
| Images / missing alt | 0 `<img>` / 0 | All SVG/CSS — fast, but no human imagery |
| Unlabeled buttons | 0 | Good |
| `lang`, canonical, OG | ✅ all present | Solid SEO/meta basics |
| External scripts | 10 | JS-heavy |
| Asset weight | index 86KB · home.css 50KB · home-engine.js 96KB | Heavy for a marketing page |
| Security headers | ✅ CSP, HSTS, X-Frame, etc. (vercel.json) | Strong |

---

## Strengths 🟢

- **Technically clean & secure:** single h1, semantic headings, `lang`, canonical, OG, a strict CSP and full security-header set. No unlabeled buttons; icons are SVG (emoji removed earlier).
- **Responsive:** no horizontal overflow at any real breakpoint (bar a 3px nudge at 360).
- **Distinctive interactive product proof:** the live rule-engine stress test + animated Journiq journey graph are a genuine differentiator most visa sites lack — this is the strongest asset.
- **Good typographic hygiene:** balanced headings, no orphan lines, editorial display type.
- **Responsible framing mostly in place:** readiness language, governance section, disclaimers.

## Priority issues

### 🔴 1. Positioning drift: "travel companion" vs "readiness intelligence"
Title is **"Whizza — AI Travel Companion"**; the hero is **"THE WORLD IS OPEN"** with destinations, and plane/flight motifs recur. The brand strategy positions Whizza as **immigration readiness & evidence intelligence** and explicitly says to avoid planes/flags/globes/generic travel. The site currently reads closer to a travel brand than an intelligence platform — this is the highest-leverage fix and it undercuts trust with serious applicants and agencies.

### 🔴 2. One very long page doing five jobs
24 sections, ~18 screens, serving travellers **and** families **and** agencies **and** corporate on a single scroll, with multiple competing primary CTAs. This raises cognitive load, buries conversion, and weakens SEO. Best practice: split into **Home / For Applicants / For Agencies / Case Map** with one primary objective per page and distinct B2C vs B2B funnels.

### 🟡 3. Reveal-on-scroll hides content by default
Sections default to `opacity:0` and depend on JS to reveal. If JS is slow/blocked or an observer misfires, content is invisible; it also hurts perceived performance and is a mild accessibility/robustness risk. Ensure a no-JS / reduced-motion fallback makes everything visible, and that the fold renders without waiting on JS.

### 🟡 4. Performance / weight
~230KB of HTML+CSS+JS before fonts, 10 scripts, plus continuous SVG/rAF animation (the graph). Likely fine on desktop, but a risk for mobile LCP/INP. Recommend: defer non-critical JS, split the engine bundle so it loads only when the stress test is in view, audit Core Web Vitals on a throttled mobile profile.

### 🟡 5. No human/photographic warmth
0 images — all SVG. Fast and consistent, but the brand calls for *selective* realistic photography (people preparing documents, consultants) to add human trust. Currently the page is entirely abstract.

### 🟡 6. Conversion clarity
Primary action ("Check my visa readiness") competes with "Explore a destination", "Ask" search, portal links, and audience CTAs. Define one primary objective above the fold and make secondary paths visibly secondary.

### 🟢/🟡 7. Minor
- 360px: 3px overflow — trim one element's min-width/gutter.
- "Stress-test / officer's mind" language is vivid but verify it never implies an approval prediction (mostly handled with disclaimers).
- Consider an accessible, list-based alternative to the animated graph for screen-reader/reduced-motion users.

---

## Recommended next steps (in order)

1. **Re-skin to the readiness-intelligence positioning** (the Clarity Atlas direction in `v3.html` already does this) — retire the "travel companion" title/hero/plane motifs.
2. **Split the page** into Home + For Applicants + For Agencies + Case Map; one funnel each.
3. **Make the fold JS-independent**, add reduced-motion/no-JS reveal fallback.
4. **Performance pass:** lazy-load the engine, defer scripts, verify CWV on mobile.
5. **Add selective photography** for human trust.
6. **Tighten conversion:** one primary CTA per page.

> Note: several cosmetic items raised earlier this program (emoji→SVG icons, heading orphans, graph realism, font refresh) are already fixed in the live file. This audit focuses on what remains.
