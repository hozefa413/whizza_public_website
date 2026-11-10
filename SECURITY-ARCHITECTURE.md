# Public Website Security Architecture — GoDaddy Deployment

**Deployment decision:** GoDaddy manages the domain and hosts the static public
site. This applies to `public/` only. Keep `WHIZZA_SURVEY_ENABLED`, analytics,
portal integration, and all LLM features disabled until their separate backend
has passed the required security gates.

> GoDaddy shared/cPanel hosting can host hardened static files. It cannot alone
> provide private subnets, a private API gateway, isolated workers, multi-AZ
> failover, or a managed private database. Do not upload the API, PostgreSQL,
> migrations, `.env`, source repository, or portal code to `public_html`.

## 1. COMPREHENSIVE ARCHITECTURAL BLUEPRINT

```mermaid
flowchart LR
  U[Public browser / bot] --> W[GoDaddy Website Security\nWAF, CDN, DDoS and bot controls]
  W --> H[GoDaddy cPanel / Apache\nHTTPS virtual host]
  H --> S[public_html\nonly the contents of public/]
  W --> O[WAF security alerts]
  H --> L[Apache access and error logs]
```

1. Keep the domain/DNS at GoDaddy. Force HTTPS, select one canonical hostname,
   and redirect the alternative hostname only at the WAF/host.
2. Enable GoDaddy Website Security (WAF/CDN/DDoS), managed rules, bot controls,
   rate limits, IP reputation, and origin-IP protection. It is the public edge.
3. Upload only the contents of `public-website/public/` to `public_html`,
   including `.htaccess`. Never upload hidden repository, backup, credential,
   or source-map files.
4. Confirm `mod_headers` is enabled. The provided `.htaccess` applies CSP,
   HSTS, clickjacking, MIME-sniffing, referrer, and permissions headers. Verify
   actual headers on the live GoDaddy hostname after every deployment.
5. Keep the survey API URL blank and the survey disabled. The deployed app is
   therefore a static marketing site, with no public data-writing endpoint.

### Future backend boundary

For survey submissions, account features, uploads, portal access, or AI, retain
GoDaddy as registrar/static host but deploy a separate backend platform:

```mermaid
flowchart LR
  U[Browser] --> W[GoDaddy WAF/CDN]
  W --> H[GoDaddy static hosting]
  W --> G[Managed API gateway]
  G --> I[Private load balancer]
  I --> A[Private API and workers]
  A --> D[Private PostgreSQL]
  A --> Q[Private cache and durable queue]
  A --> X[Immutable audit log / SIEM]
```

Public traffic must terminate at a WAF/API gateway, not the Node process. The
backend provider must support private networking, secret management,
backup/restore, and multi-zone availability. CORS must allow only the exact
GoDaddy website origin.

## 2. CYBER SECURITY POSTURE & THREAT MITIGATION Matrix

| Threat | Static GoDaddy launch | Required before dynamic/AI features |
| --- | --- | --- |
| XSS / clickjacking | CSP, `frame-ancestors 'none'`, `X-Frame-Options: DENY`; no user content is rendered. | Remove inline scripts, use CSP hashes/nonces, encode untrusted DOM values. |
| SQL, NoSQL, command injection | No writable backend exists. | Strict JSON schemas, allow-listed fields, parameterized queries, no shell execution, RLS/least privilege. |
| Credential stuffing / session theft | No accounts or sessions on shared hosting. | HttpOnly Secure cookies, MFA for privileged users, rotation/revocation, app + gateway login limits. |
| L7 DDoS, scanning, bots | WAF/CDN caching, managed rules, IP/bot controls, challenge/rate limits. | Tiered gateway/application/database rate limits; challenge anonymous writes. |
| CSRF / open redirect | No state changes; configured portal redirect already requires HTTPS. | CSRF/origin checks and exact redirect allow-list. |
| Secret exposure | Web root contains only approved static files. | Vault/managed identity, CI secret scanning, separate deploy identity. |
| Audit tampering | Retain WAF/host logs outside `public_html`. | Append-only audit stream in a separate SIEM/security account. |
| Prompt injection / insecure LLM output | No public LLM endpoint exists. | Treat documents/retrieval as data; fixed system policy, allow-listed tools, tenant-scoped retrieval, JSON schema validation, human review, text-only rendering. |
| Training-data poisoning | No model training or public ingestion. | Signed/provenanced corpus, review queue, immutable source records; no customer-data training by default. |

The current CSP still permits `'unsafe-inline'` because the site uses inline
scripts. That is transitional only; move scripts/handlers externally and use
hashes/nonces before enabling customer data or account features.

## 3. ADVANCED RATE LIMITING & TRAFFIC CONTROL PLAN

Configure these initial GoDaddy WAF/CDN policies, then tune from measured logs:

| Traffic | Initial threshold | Action |
| --- | --- | --- |
| All uncached traffic | 300 requests/IP/min | WAF rate limit; `429` or managed challenge. |
| HTML pages | 60 requests/IP/min | Challenge repeated reloads/scanners. |
| Static assets | 2,000 requests/IP/min | Serve through CDN cache; investigate cache-bypass patterns. |
| Scanner paths | Block `/wp-admin`, `/wp-login.php`, `.env`, `.git`, CGI probes and common exploit paths | No legitimate use on this static site. |
| IP reputation / geography | Business-and-legal-approved policy | Block known malicious reputation; challenge rather than broadly block where possible. |

If the purchased GoDaddy plan lacks WAF/CDN/bot controls, the website can be
hosted but does **not** meet the hostile-internet perimeter requirement.

For later dynamic routes, use three layers: edge/gateway/application. Start with
60 anonymous reads/IP/min (burst 20), 20 survey attempts/IP/10 minutes and 5
accepted survey writes/IP/10 minutes, login at 5 per HMAC(email)+IP/15 minutes,
120 authenticated requests/user/min, and 10 expensive analysis jobs/user/min.
Return `429` plus `Retry-After`; never reveal account existence. Never trust
browser-supplied `X-Forwarded-For`, cookies, user agent, or admin flags.

## 4. FAILURE MODES & FALLBACK MECHANISMS

| Failure mode | Static GoDaddy response | Dynamic-service response when added |
| --- | --- | --- |
| Hosting/WAF outage | Provider error page; communicate by independent status channel. | Tested DNS/static failover; never expose API origin as a shortcut. |
| Large L7 DDoS | CDN cache serves assets; WAF challenges/blocks abusive traffic. | Raise challenge mode, disable anonymous writes, keep origin private. |
| Header misconfiguration | Site may render but fails security posture. | Staging subdomain, header scan, versioned release and rollback. |
| DB lock/outage | Not applicable while data collection is disabled. | Generic `503`, tight timeouts, circuit breaker, durable queues, tested failover/restore. |
| External dependency outage | Analytics remains off; no form post occurs. | Bounded retries/queue; no fabricated LLM or government-source response. |
| Logging failure | Retain GoDaddy WAF/access logs per plan; inspect during incident. | Alert on telemetry lag; privileged changes fail closed without immutable audit evidence. |

## GoDaddy go-live acceptance criteria

- [ ] HTTPS, canonical-host redirect, HSTS, and every `.htaccess` header are
  verified on the actual GoDaddy domain.
- [ ] GoDaddy Website Security WAF/CDN is enabled, and its bot/rate-limit rules
  are tested on a password-protected `preview` subdomain.
- [ ] The web root has only the approved `public/` release; directory listing,
  `.git`, `.env`, backup archives, and source maps are inaccessible.
- [ ] `npm --prefix public-website run check` passes before each upload.
- [ ] Survey, portal, analytics, and LLM features remain disabled until their
  separate private backend passes penetration, load, restore, audit-log, and
  legal/privacy tests.
- [ ] A named owner receives WAF alerts, certificate-expiry alerts, uptime
  notifications, and owns the documented rollback process.
