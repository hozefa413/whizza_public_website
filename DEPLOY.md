# Whizza public website — deploy & update guide

This repository deploys the static public website from `public/`.
The survey requires the Whizza core API, and product links require a configured
B2C portal URL. Configure both before production launch. File paths in the
inventory below are relative to `public/`, except where marked repository-root.
Follow [`LAUNCH-READINESS.md`](LAUNCH-READINESS.md) for the ordered production
readiness checklist and launch gates.

## What's in the package

| File | What it is |
|---|---|
| `index.html` | The public marketing website. |
| `404.html` | Friendly "page not found". |
| `privacy.html`, `terms.html` | Public privacy and terms drafts. |
| `thank-you.html` | Survey submission confirmation page. |
| `robots.txt` | Lets search engines index the site. |
| `_headers` | Security + cache headers for Cloudflare Pages. |
| `.htaccess` | Security + cache headers for Apache-based shared hosting such as GoDaddy cPanel. |
| `survey.html` | Product survey page linked from the main website. |
| `assets/` | Shared readiness styles, survey styles and scripts, configuration, and site icons. |
| `assets/api-config.js` | Core API URL for survey submissions. |
| `vercel.json` in this project directory | Configures `public/` as static output and applies the site's redirects, security headers, and caching. |
| `.nojekyll` | Makes GitHub Pages serve files as-is. |

Before deployment, set `window.WHIZZA_CORE_API_BASE_URL` in
`public/assets/api-config.js` (or configure a same-origin `/api` reverse proxy),
and add the public website origin to the core API's exact CORS allowlist. The
current live build (`index.html`) does not link a B2C portal; the portal link
and its `portal-config.js` (`window.WHIZZA_B2C_PORTAL_URL`) ship with the
next-gen design (`v3.html`) and are added when that portal goes live. Survey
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
   npm --prefix core-api run db:migrate
   ```

3. Ensure the restricted runtime role has the survey insert policy and grants:

   ```sh
   npm --prefix core-api/apps/api run create-app-role
   ```

4. Set `window.WHIZZA_CORE_API_BASE_URL` in
   `public/assets/api-config.js` to the deployed API origin, such as
   `https://api.example.com`. If the website host reverse-proxies `/api` to the
   core API on the same origin, leave it empty instead. Set
   `window.WHIZZA_SURVEY_ENABLED = true` only after the staging checks in the
   next step pass.
5. Deploy the updated static `public/` directory and submit a test survey. A
   successful request returns HTTP `201`; confirm storage through an authorized
   database/admin connection. The runtime API role intentionally cannot read
   survey responses.

Historical spreadsheet responses have not been imported into PostgreSQL.

---

## Part 1 — Deploy it (pick ONE host)

### Option A — Cloudflare Pages (free, fast CDN)
1. **dash.cloudflare.com → Workers & Pages → Create → Pages → Upload assets.**
2. Upload the contents of `public/`. Live in seconds. Add your custom domain in the dashboard.

### Option B — Vercel (free)
1. **vercel.com → Add New → Project → deploy** (drag the folder or connect a repo).
   For a monorepo deployment, set the Vercel project root to `public-website/`;
   its `vercel.json` sets `public/` as the output directory.
2. Add your domain under **Settings → Domains**.

### Option C — GitHub Pages (free, git-based)
1. Configure a GitHub Pages workflow to upload only the contents of `public/`.
2. Upload only the public website's `public/` directory, not the monorepo root;
   the other project code and internal archives must not be deployed as static files.
3. Add a custom domain in the repository's Pages settings if needed.

### Option D — Traditional shared hosting (cPanel / GoDaddy / Hostinger / any FTP)
1. Open your host's **File Manager** (or connect via FTP with FileZilla).
2. Upload only the contents of `public/` into the **`public_html`** (or `www`) folder.
3. Done — `index.html` is served automatically at your domain.

**Any host works** because it's just static files. If you already own a domain,
your registrar or host has a "File Manager" or "Deploy" option — upload here.

### GoDaddy cPanel staging preview

For the staging preview at `preview.whizzaiq.com`:

1. In GoDaddy cPanel, create the `preview` subdomain and assign it a separate
   document root such as `public_html/preview`. Do not point it at the production
   document root.
2. Confirm the subdomain DNS points to this hosting account and provision its
   HTTPS certificate. Do not test the preview over plain HTTP.
3. Enable **Directory Privacy** for the staging document root so the preview is
   password-protected. `robots.txt` alone is not access control.
4. In File Manager, enable showing hidden files, then upload only the *contents*
   of this project's `public/` directory to the staging document root. Include
   `.htaccess`; it supplies Apache security/cache headers. Do not upload the
   monorepo or overwrite production files.
5. Keep `WHIZZA_CORE_API_BASE_URL` blank and `WHIZZA_SURVEY_ENABLED` false until
   the API/CORS/database and staging submission checks are complete. The portal
   URL and analytics ID can remain blank.
6. Verify all pages, redirects, HTTPS, and response headers on
   `https://preview.whizzaiq.com/`. The public domain must not be switched until
   the preview passes QA and a production cutover is explicitly approved.

---

## Part 2 — How to update content frequently

This is the important question. Your options, from simplest to most powerful:

### Level 1 — Edit & re-upload (works everywhere, manual)
The content lives inside `index.html`. To change wording, edit that file and
re-upload it through your chosen host, or re-upload via File Manager/FTP.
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
- **Vercel / Cloudflare Pages** both do this: "Import from Git", pick the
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
- **Right now:** deploy via **Level 2** (Cloudflare Pages or Vercel connected to a Git
  repo). Frequent updates = edit + push. Nothing else needed.
- **When a marketing team starts editing daily:** move to **Level 3** — add Decap/
  Tina on top of the repo, or rebuild in Framer. That's exactly what the Next.js
  frontend project in this repository is the path toward.

> A raw HTML file on a domain can't be "edited live" from the host — updating always
> means replacing the file. Git-connected hosting makes that replacement a one-line
> `git push`; a CMS makes it a dashboard click. Pick based on who edits and how often.
