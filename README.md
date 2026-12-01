# Whizza monorepo

This repository groups the Whizza project's separately deployable modules:

| Path | Responsibility |
|---|---|
| `public-website/` (repository root here) | Public marketing website, SEO/legal pages, and survey client. Static assets are under `public/`. The consumer entry point (B2C portal link) ships with the next-gen design (`v3.html`) and is wired when that portal goes live. |
| `core-api/` | Shared PostgreSQL API, migrations, shared packages, and infrastructure. Consumed by both channel apps; serves no frontend itself. |
| `b2c-app/` | B2C self-serve **customer journey portal** (frontend); the consumer-facing counterpart of the B2B app, linked from the public site once the portal URL is wired in the next-gen design. |
| `b2b-app/` | Subscription-based B2B agency workspace frontend and its internal documentation. |
| `whizza-engine/` | Channel-agnostic AI readiness engine (rules + ML + LLM) consumed by both B2C and B2B. |

The modules share Git history and CI, but keep separate deployment outputs and
configuration. The public survey posts to the separately deployed core API, and
the public site links consumers to the B2C portal rather than hosting it.
See `DEPLOY.md`, `core-api/README.md`, `b2c-app/README.md`, and
`b2b-app/README.md` for per-module guidance.
Use [`LAUNCH-READINESS.md`](LAUNCH-READINESS.md) for the public site's
production launch plan and [`SECURITY-ARCHITECTURE.md`](SECURITY-ARCHITECTURE.md)
for the GoDaddy deployment boundary, WAF controls, and future backend design.

The public website is a **self-contained, independently deployable package**:
it has no build step or framework, needs no sibling module to run, and never
calls another module's services at build time. Run it on its own dedicated port
(8799, so it never collides with `b2c-app` on 8900 or the OCR tools on 8901):

```sh
npm run dev      # serve public/ on http://localhost:8799 (clean URLs, like Vercel)
npm run check    # syntax + inline-script checks for this package only
npm run build    # static site: runs check (there is nothing to compile)
```

When working from the full Whizza monorepo, each module is checked on its own:

```sh
npm --prefix public-website run check
npm --prefix core-api run check
npm --prefix b2b-app run check
```

## Public website contents

| File | What it is |
|---|---|
| `index.html` | **The marketing website.** One self-contained file — all CSS, JS and graphics are inline. |
| `survey.html` | The product survey page, linked from the website. |
| `waitlist.html` | Lightweight early-access waitlist sign-up page (`/waitlist`). |
| `assets/waitlist.js` | Waitlist behaviour: validation and submission (`type=waitlist`). |
| `thank-you.html` | Confirmation page shown after a successful survey or waitlist submission. |
| `privacy.html`, `terms.html` | Public privacy and terms drafts. |
| `404.html` | Friendly "page not found". |
| `assets/styles.css` | Shared design system (also used by the survey page). |
| `assets/survey.css` | Survey-only layout, decorations and responsive rules. |
| `assets/survey.js` | Survey behaviour: country data, validation, submission. |
| `assets/api-config.js` | Core API base URL configuration for survey submissions. |
| `assets/portal-config.js` | B2C customer portal destination; set the URL before launch. |
| `robots.txt` | Search engine indexing. |
| `.htaccess` | Security + cache headers for GoDaddy cPanel/Apache hosting. |
| `_headers` | Equivalent security + cache headers for alternate edge hosts that support this format. |
| Repository-root `vercel.json` | Vercel configuration that publishes only `public/`, excluding archives and internal files. |
| `.nojekyll` | Makes GitHub Pages serve files as-is. |
| `DEPLOY.md` | Deployment and content-update guide. |

The marketing homepage uses its own visual system and locally authored
illustrations. The survey uses the shared styles and survey-specific stylesheet.

## Local preview

`public/survey.html` loads `public/assets/` over HTTP, so open it through a server
rather than double-clicking the file:

```sh
python3 -m http.server 8899 --directory public
# then visit http://localhost:8899/survey.html
```

---

## The survey

### Structure

`survey.html` is one form (`#surveyForm`) in three sections:

1. **Your travel plans** — country, visa route, how they prepare.
2. **Where the friction lives** — difficulties, confidence, rejection concern.
3. **The product people would trust** — pre-check interest, trust, price,
   the one thing they'd change, Document Stress Test opt-in, and contact details.

### Fields

| Field name | Type | Required | Notes |
|---|---|---|---|
| `country` | select | yes | Searchable picker, flag + name |
| `recent_visa` | select | yes | Schengen / UK / USA / Japan / Canada / Other |
| `preparation` | select | yes | How they prepare the application |
| `challenges` | checkbox × 6 | at least one | Multi-select |
| `challenge_comments` | textarea | no | Free text |
| `confidence` | select | yes | Five-point scale |
| `rejected` | select | yes | Yes / No |
| `checker_interest` | select | yes | Definitely → Probably not |
| `trust_choice` | select | yes | AI / human / both / none |
| `price` | select | yes | Three price bands |
| `change_one` | textarea | yes | The one thing they'd change |
| `stress_test` | select | yes | Document Stress Test opt-in |
| `email` | email | yes | Format-validated client and server side |
| `phone_country` | select | yes | Dial code picker, auto-set from `country` |
| `phone` | tel | yes | |
| `consent` | checkbox | no | Permission to contact them |
| `company` | text | — | **Honeypot.** Hidden; if filled, the submission is silently dropped as a bot. |

Choosing **Other** on any select injects a required "Please specify" textarea
named `other_<field>`. Those answers are merged into the `otherDetails` column
rather than getting their own database column; all answers are retained in the
submission's JSONB payload.

### Behaviours worth knowing

- **Greeting chips.** Picking a country swaps the three chips under the intro to
  that language (`GREETINGS` in `assets/survey.js`). Unmapped countries fall back
  to Hello / Hi / Welcome.
- **Country pickers.** Both country and dial-code selects are progressively
  enhanced into searchable dropdowns; the real `<select>` stays in the DOM as the
  form value, so the form still works if that enhancement fails.
- **Phone code auto-fill.** Selecting a country sets the matching dial code.
- **Validation** runs in JS (`novalidate` is set on the form). Messages name the
  missing field and scroll it into view instead of a generic error.

### Where the answers go

```text
survey.html form
  → POST (URL-encoded, type=survey) → Whizza core API → PostgreSQL
```

The survey posts directly to the Whizza core API at
`POST /api/public/submissions`; the API validates the response and stores it in
PostgreSQL. The API URL is configured in `assets/api-config.js` as
`window.WHIZZA_CORE_API_BASE_URL`. Set it to the core API's origin for
cross-origin deployments, or leave it empty when the site host reverse-proxies
`/api` to the core API. The core API must allow the website's exact origin in
`CORS_ALLOWED_ORIGINS`. There is no Google Sheets or Apps Script submission
integration. Historical spreadsheet responses, if any existed, have not been
imported into PostgreSQL.

Set `window.WHIZZA_B2C_PORTAL_URL` in `assets/portal-config.js` to the deployed
B2C portal's HTTPS URL before production. Until then, product links land on a
notice page rather than opening the retained prototype.

---

## The waitlist

`waitlist.html` (`/waitlist`) is a short, low-friction early-access sign-up — the
"Join the waitlist" call-to-action from the homepage stress-test points here. It
reuses the survey's shared styles (`styles.css` + `survey.css`) and the same core
API, storing rows under a separate `waitlist` submission type.

### Fields (`#waitlistForm`, in `assets/waitlist.js`)

| Field name | Type | Required | Notes |
|---|---|---|---|
| `email` | email | yes | Format-validated client and server side |
| `fullname` | text | no | Sent to the API as `name` |
| `segment` | select | no | `traveller` / `agency` / `other` |
| `destination` | text | no | Free text — where/which visa |
| `notes` | textarea | no | Free text |
| `consent` | checkbox | no | Permission to contact them |
| `company` | text | — | **Honeypot.** Hidden; if filled, the submission is silently dropped as a bot. |

### Where the answers go

```text
waitlist.html form
  → POST (URL-encoded, type=waitlist) → Whizza core API → PostgreSQL
```

Same endpoint and configuration as the survey: `POST /api/public/submissions`,
URL from `window.WHIZZA_CORE_API_BASE_URL`. Rows land in
`whizza.public_site_submissions` with `submission_type = 'waitlist'`; all answers
are kept in the JSONB `payload`. The core-app migration
`apps/api/db/0010_public_site_waitlist.sql` widens the table's type constraint to
accept `waitlist`, and the API's `handleWaitlistSubmission` validates and
rate-limits it exactly like the survey (5 submissions / 10 min per client).

### Going live

Both the survey and the waitlist are gated by the same flag. In
`assets/api-config.js` set `window.WHIZZA_SURVEY_ENABLED = true` and point
`window.WHIZZA_CORE_API_BASE_URL` at the core API origin, after the migration has
run and the API allows the site's origin in `CORS_ALLOWED_ORIGINS`. Until then the
waitlist shows "The waitlist is not open yet." and the button is disabled.

**Read the sign-ups:**

```sql
SELECT created_at, email, consent, payload
FROM whizza.public_site_submissions
WHERE submission_type = 'waitlist'
ORDER BY created_at DESC;
```

---

## Editing notes

**Bump the cache-busting version.** `survey.html` links its assets with a `?v=`
query (`assets/survey.css?v=20260820`). Change a file in `assets/` without bumping
it and returning visitors keep the old cached copy. Re-upload `survey.html`
whenever you re-upload `assets/`.

**Responsive breakpoints in `assets/survey.css`:**

| Width | What changes |
|---|---|
| ≤ 1180px | Intro orbits hidden — outside a 760px intro they collide with the headline |
| ≤ 900px | Greeting chips dock into a row under the intro instead of floating |
| ≤ 620px | Single-column checkboxes, form stamps hidden, tighter padding |
| ≤ 420px | Greeting chips compact further |

The decorative layers (`.survey-skyscape`, `.greeting-layer`, `.intro-orbit`,
`.form-stamp`) are `position:fixed`/`absolute` and sit behind the content. On
narrow screens there are no side gutters for them, which is why several are hidden
rather than repositioned.

**Grid-label gotcha.** `.survey-form label` is `display:grid`, so *every bare text
run becomes its own grid row*. A label like `Email address <span>Required</span>`
stacks onto two lines. Wrap inline content in `<span class="label-row">` to keep it
on one line.

---

## Collaboration workflow

The local repositories have no remotes configured yet. When a remote is added,
use a protected `main` branch and feature branches with pull requests. Run the
checks below and verify the survey, API origin, and B2C portal URL in a staging
deployment before promoting changes to production.

## Release Checks

- Confirm the website loads on desktop and mobile.
- Check the survey at a narrow width (~390px): no decorative chip or stamp should
  overlap the headline, lead text or any question.
- Submit the survey with one, several, and all six difficulty options selected.
- Confirm optional comments are included in the survey submission.
- Pick **Other** on a select and confirm the "Please specify" box appears and blocks
  submission until filled.
- Submit with fields missing and confirm the message names the field and scrolls to it.
- Confirm a disposable survey submission reaches PostgreSQL with all submitted
  answers in its JSONB payload. Do not use real personal information for testing.
- Confirm the `?v=` asset versions were bumped if anything in `assets/` changed.
- Confirm the favicon and `Whizza IQ` browser title appear.
- Review `DEPLOY.md` before publishing.

## Rollback

If a production deployment is faulty, pause promotion and revert the responsible pull request. Do not rewrite shared branch history.
