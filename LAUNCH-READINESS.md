# Public website launch-readiness path

This is the ordered fix path from the current static-site state to a reviewed
public launch. The supplied readiness percentages (about 55% overall and 85%
for the static marketing site) are directional estimates, not measured release
criteria. Use the acceptance checks below for the actual go/no-go decision.

## Current verified status

| Area | Current status | Remaining work |
|---|---|---|
| Static pages, visual design, mobile layout, SEO assets | Mostly implemented | Verify deployed output, metadata, breakpoints, links, and accessibility. |
| Static hosting/security headers | Hosting configs exist | Configure the chosen host/domain and verify its deployed headers and output directory. |
| Survey to PostgreSQL | API endpoint and migration `0007` exist | API URL is blank; production API/database, exact CORS origin, migration, role grants, and staging submission test are still required. |
| B2C portal path | Redirect/config support exists | Portal URL is blank. Choose and deploy the real portal or keep the link in an unavailable/coming-soon state. |
| Privacy and terms | Draft pages exist | Both explicitly require entity details, policy decisions, and qualified legal review. Do not present drafts as final policies. |
| Analytics and consent | Consent-gated code exists | GA4 measurement ID is blank. Analytics is optional; leave disabled unless selected and legally reviewed. |
| Launch QA and monitoring | Partial configuration/check scripts exist | Run production-domain QA, accessibility/performance checks, and configure monitoring and incident ownership. |

### Live-domain check (2026-11-10)

The configured `https://whizzaiq.com/` returned HTTP 200, but did not serve
this repository's public site. Its sitemap currently lists only the homepage;
`/survey.html`, `/privacy.html`, and `/terms.html` returned HTTP 404. The
domain/hosting deployment must be connected to this project's `public/`
directory and verified before launch. This cannot be corrected from repository
code alone; it requires access to the chosen hosting provider and domain
configuration.

The requested staging target is GoDaddy cPanel at `preview.whizzaiq.com`.
Create a separate, password-protected document root there; do not overwrite
the production document root while previewing this build.

## Phase 0 — Choose the launch mode

Choose one before configuring production:

- **Coming-soon marketing launch:** publish marketing pages only. Keep the
  survey CTA disabled or clearly labeled as unavailable until its backend
  passes Phase 2. Keep the customer-portal link in its unavailable state until
  the portal is deployed. Do not imply these features are live.
- **Functional public launch:** complete every required phase below before
  advertising the survey or portal as available.

Do not silently point production configuration at localhost, a prototype, or a
developer database.

## Phase 1 — Collect real launch inputs

Record and approve these values before changing production configuration:

- [ ] Production public website origin, including the exact scheme and host,
  such as `https://www.example.com`.
- [ ] Production core API origin, such as `https://api.example.com`, or the
  chosen same-origin `/api` reverse-proxy route.
- [ ] Production B2C portal URL, or confirmation that the portal link remains
  unavailable at launch.
- [ ] Operating legal entity name, registered address, privacy contact, and
  supported jurisdictions.
- [ ] Counsel-approved governing law, age policy, retention period, privacy
  rights/request process, terms, and survey consent wording.
- [ ] Decision on analytics: disabled (recommended until there is a need), or
  chosen provider, measurement ID, and counsel-approved consent/privacy text.
- [ ] Named owners for deployment, database, privacy requests, uptime alerts,
  survey failures, and incident response.

Do not invent legal details, API/portal hostnames, or analytics IDs.

## Phase 2 — Deploy the API and PostgreSQL survey path

The browser form posts to `POST /api/public/submissions`. The API validates the
submission and writes it to `whizza.public_site_submissions`; migration `0007`
creates that table, rate-limit storage, and the restricted insert policy.

1. Provision the production PostgreSQL database and core API deployment using
   the steps in [`core-api/apps/api/README.md`](../core-api/apps/api/README.md).
   Keep migration/admin and runtime credentials server-side.
2. Set production `CORS_ALLOWED_ORIGINS` to the exact public site origin. Do
   not use wildcard origins. Configure HTTPS and the API's production security
   settings before public exposure.
3. Apply pending migrations, including `0007`, using the migration/admin
   connection:

   ```sh
   npm --prefix core-api run db:migrate
   ```

4. Provision or refresh the restricted runtime role and survey insert policy:

   ```sh
   npm --prefix core-api/apps/api run create-app-role
   ```

5. Set `window.WHIZZA_CORE_API_BASE_URL` in
   [`public/assets/api-config.js`](public/assets/api-config.js) to the
   production API origin. Leave it empty only when the website host is
   deliberately reverse-proxying `/api` to that API on the same origin.
   Leave `window.WHIZZA_SURVEY_ENABLED` as `false` until the staging checks
   below pass; then set it to `true` as the explicit collection launch switch.
6. Deploy the site and API to a staging environment first. Submit valid,
   invalid, and rate-limited test responses. Confirm valid submissions return
   HTTP `201`, errors are visible and recoverable in the form, and an authorized
   database operator can verify the stored row. The runtime API role
   intentionally cannot read survey responses.
7. Remove test records using the approved data-retention procedure. Do not use
   real applicant documents or sensitive immigration details in the marketing
   survey.

**Gate:** do not call the survey live until a staging submission is verified
end-to-end and the production API origin/CORS/migration/runtime grants are
confirmed.

## Phase 3 — Decide and configure the customer conversion path

1. Deploy the actual B2C customer portal to an approved HTTPS origin.
2. Set `window.WHIZZA_B2C_PORTAL_URL` in
   [`public/assets/portal-config.js`](public/assets/portal-config.js).
3. Test every public product/portal link on desktop and mobile, including
   redirects, unavailable states, and navigation back to the public site.

If no real portal is ready, keep the current unavailable/coming-soon behavior
and remove or relabel CTAs that would otherwise imply a functioning customer
product.

## Phase 4 — Complete privacy, terms, and consent

1. Have qualified counsel review and approve
   [`public/privacy.html`](public/privacy.html) and
   [`public/terms.html`](public/terms.html) for the actual operating entity,
   jurisdictions, API/database vendors, and data flows.
2. Replace draft notices only with confirmed information: entity/address,
   purposes and legal basis, recipients/processors, international transfers,
   retention/deletion schedule, contact and rights-request procedure, governing
   law, dispute terms, and age eligibility.
3. Confirm survey consent is optional where described, unbundled from required
   processing, recorded correctly, and reflected in the API payload and policy.
4. Verify cookie controls: no optional analytics before affirmative consent;
   reject keeps analytics off; preferences persist; settings can be reopened;
   consent can be withdrawn. Align copy with the actual behavior.
5. Do not enable analytics until its provider, measurement ID, privacy wording,
   and consent behavior have been approved. A blank analytics ID is a safe
   disabled state and is acceptable if analytics is not needed.

**Gate:** draft legal pages must not be represented as final, and no tracking
that requires consent may run before consent.

## Phase 5 — Verify public claims and page behavior

- [ ] Review all visa-rule, processing-time, success, eligibility, and
  government-affiliation claims against current authoritative sources. Remove
  or qualify claims that cannot be substantiated; date/version citations where
  appropriate.
- [ ] Confirm the website clearly states that Whizza is independent, not a
  government authority, and does not guarantee immigration outcomes.
- [ ] Test every CTA, navigation item, form label, required-field error, invalid
  email state, network failure state, loading state, thank-you redirect, and
  404 page.
- [ ] Check images and icons for meaningful alt text (or empty alt for
  decorative images), keyboard access, visible focus, contrast, semantic
  headings, and screen-reader labels/status messages.
- [ ] Verify layouts at narrow mobile, tablet, and desktop widths on actual
  browsers/devices; ensure sticky CTAs do not obscure content or form controls.
- [ ] Run broken-link and canonical/metadata checks on every public page.

## Phase 6 — Performance, deployment, and operations

1. Run the existing public-site code checks:

   ```sh
   npm --prefix public-website run check
   ```

2. Run Lighthouse (or equivalent) against the deployed staging domain on
   mobile and desktop. Record Core Web Vitals, accessibility, SEO, and
   performance results; fix material issues rather than treating a passing
   score as the sole gate.
3. Verify image dimensions, formats, compression, caching, HTTPS redirects,
   security headers, `robots.txt`, `sitemap.xml`, favicon files, and Open Graph
   image from the deployed site.
4. Configure uptime monitoring for the public site and API health endpoint.
   Alert on API downtime, elevated survey failures/429s, database connectivity
   errors, and certificate expiry. Do not include submitted survey content or
   personal data in monitoring logs.
5. Document who receives alerts, how to disable the survey CTA during an
   outage, how to restore service, and how to process privacy/deletion requests.
6. Confirm database backups, restore testing, retention, access control, and
   deletion procedures with the API/database owner.

## Go-live checklist

- [ ] Launch mode is explicitly chosen; unavailable features are not presented
  as live.
- [ ] Production API/database is reachable over HTTPS; migration `0007` and
  runtime role grants are verified.
- [ ] The production domain serves the current `public/` build; homepage,
  sitemap, survey state, legal pages, and deployed headers match this release.
- [ ] Exact production CORS origin and public API URL are configured.
- [ ] Staging survey submit/error/rate-limit flows passed; production smoke test
  has an owner.
- [ ] Portal is either deployed and tested or clearly marked unavailable.
- [ ] Privacy Policy and Terms are approved and no longer marked as drafts if
  the site is presented as a fully functional public service.
- [ ] Analytics is either intentionally off or consent-tested and policy-aligned.
- [ ] Claims, accessibility, mobile, performance, broken links, metadata,
  headers, and images were checked on the deployed domain.
- [ ] Monitoring, incident ownership, backups, retention, and deletion
  procedures are in place.

## References

- [Public site deployment guide](DEPLOY.md)
- [Core API setup and survey endpoint](../core-api/apps/api/README.md)
- [Local development and API CORS setup](../core-api/docs/operations/local-dev.md)
- [Survey database migration `0007`](../core-api/apps/api/db/0007_public_site_submissions.sql)
