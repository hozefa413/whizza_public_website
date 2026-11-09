# Whizza public website — deploy & update guide

This repository deploys the static public website from `public/`.
The survey requires the Whizza core API, and product links require a configured
B2C portal URL. Configure both before production launch. File paths in the
inventory below are relative to `public/`, except where marked repository-root.

## What's in the package

| File | What it is |
|---|---|
| `index.html` | The public marketing website. |
| `portal.html` | Redirects to the configured B2C customer portal. |
| `404.html` | Friendly "page not found". |
| `privacy.html`, `terms.html` | Public privacy and terms drafts. |
| `thank-you.html` | Survey submission confirmation page. |
| `robots.txt` | Lets search engines index the site. |
| `_headers` | Security + cache headers (Netlify / Cloudflare Pages). |
| `survey.html` | Product survey page linked from the main website. |
| `assets/` | Shared readiness styles, survey styles and scripts, configuration, and site icons. |
| `assets/api-config.js` | Core API URL for survey submissions. |
| `assets/portal-config.js` | B2C customer portal URL used by product links. |
| Repository-root `netlify.toml`, `vercel.json` | Configure only `public/` as static output. |
| `.nojekyll` | Makes GitHub Pages serve files as-is. |

Before deployment, set `window.WHIZZA_CORE_API_BASE_URL` in
`public/assets/api-config.js` (or configure a same-origin `/api` reverse proxy),
set `window.WHIZZA_B2C_PORTAL_URL` in `public/assets/portal-config.js`, and add
the public website origin to the core API's exact CORS allowlist. Survey
submissions are sent to `POST /api/public/submissions` and stored by the core
API in PostgreSQL. There is no Google Sheets or Apps Script submission
integration. Historical spreadsheet responses, if any, have not been imported.

### Enable live survey submissions

1. Deploy the core API with its PostgreSQL connection configured and the exact
   public website origin in `CORS_ALLOWED_ORIGINS` (for example,
   `https://www.example.com`; do not include a path or trailing slash).
2. With the API migration/admin database credentials configured, run this from
   the monorepo root to apply any pending migrations, including `0007`:

   ```sh
   npm --prefix core-app run db:migrate
   ```

3. Ensure the restricted runtime role has the survey insert policy and grants:

   ```sh
   npm --prefix core-app/apps/api run create-app-role
   ```

4. Set `window.WHIZZA_CORE_API_BASE_URL` in
   `public/assets/api-config.js` to the deployed API origin, such as
   `https://api.example.com`. If the website host reverse-proxies `/api` to the
   core API on the same origin, leave it empty instead.
5. Deploy the updated static `public/` directory and submit a test survey. A
   successful request returns HTTP `201`; confirm storage through an authorized
   database/admin connection. The runtime API role intentionally cannot read
   survey responses.

Historical spreadsheet responses have not been imported into PostgreSQL.

---

## Part 1 — Deploy it (pick ONE host)

### Option A — Netlify (easiest, free, recommended)
1. Go to **app.netlify.com** → sign up.
2. Deploy the contents of `public/` ("Deploy manually").
3. It's live in ~10 seconds at a `something.netlify.app` URL.
4. Add your domain: **Site settings → Domain management → Add a custom domain**,
   then point your domain's DNS at Netlify (they show you exactly what to set).

### Option B — Cloudflare Pages (free, fast CDN)
1. **dash.cloudflare.com → Workers & Pages → Create → Pages → Upload assets.**
2. Upload the contents of `public/`. Live in seconds. Add your custom domain in the dashboard.

### Option C — Vercel (free)
1. **vercel.com → Add New → Project → deploy** (drag the folder or connect a repo).
2. Add your domain under **Settings → Domains** and set the project root to
   `public/`.

### Option D — GitHub Pages (free, git-based)
1. Configure a GitHub Pages workflow to upload only the contents of `public/`.
2. Upload only the public website's `public/` directory, not the monorepo root;
   the other project code and internal archives must not be deployed as static files.
3. Add a custom domain in the repository's Pages settings if needed.

### Option E — Traditional shared hosting (cPanel / GoDaddy / Hostinger / any FTP)
1. Open your host's **File Manager** (or connect via FTP with FileZilla).
2. Upload only the contents of `public/` into the **`public_html`** (or `www`) folder.
3. Done — `index.html` is served automatically at your domain.

**Any host works** because it's just static files. If you already own a domain,
your registrar or host has a "File Manager" or "Deploy" option — upload here.

---

## Part 2 — How to update content frequently

This is the important question. Your options, from simplest to most powerful:

### Level 1 — Edit & re-upload (works everywhere, manual)
The content lives inside `index.html`. To change wording, edit that file and
re-upload it (drag onto Netlify again, or re-upload via File Manager/FTP).
- ✅ Works on every host. ✅ No tools to learn.
- ❌ Manual every time. ❌ You edit raw HTML. Fine for occasional tweaks; tedious
  if you're changing copy weekly.

### Level 2 — Git-connected host (RECOMMENDED for you)
Instead of drag-and-drop, connect the host to a **GitHub repo**. Then updating is:
```
edit index.html  →  git commit  →  git push
```
…and the host **auto-deploys in ~30 seconds**. No FTP, no re-uploading, and you
get a full history + instant rollback if something breaks.
- **Netlify / Vercel / Cloudflare Pages** all do this: "Import from Git", pick the
  repo, every push to `main` goes live automatically.
- This is the sweet spot for a founder shipping frequent changes.

### Level 3 — A CMS, so non-developers can edit (for a marketing team)
When someone who *doesn't* touch code needs to change copy/images regularly, add a
**content management system** so they edit in a friendly dashboard, not HTML:
- **Git-based CMS** (free, sits on top of your repo): **Decap CMS** or **TinaCMS** —
  gives a visual "edit this page" admin that writes changes back to Git, which
  auto-deploys. Best if you keep the current setup.
- **Headless CMS**: **Sanity**, **Contentful**, **Storyblok** — content lives in a
  cloud dashboard; the site pulls it in. More power, more setup.
- **Website builder**: **Framer** or **Webflow** — rebuild the marketing site there
  and the marketing team edits visually with zero code. Trade-off: you leave hand-
  coded HTML behind.

### The honest recommendation
- **Right now:** deploy via **Level 2** (Netlify/Cloudflare Pages connected to a Git
  repo). Frequent updates = edit + push. Nothing else needed.
- **When a marketing team starts editing daily:** move to **Level 3** — add Decap/
  Tina on top of the repo, or rebuild in Framer. That's exactly what the Next.js
  frontend project in this repository is the path toward.

> A raw HTML file on a domain can't be "edited live" from the host — updating always
> means replacing the file. Git-connected hosting makes that replacement a one-line
> `git push`; a CMS makes it a dashboard click. Pick based on who edits and how often.
