// Set to the HTTPS API origin, or leave empty only when this host reverse-proxies /api.
window.WHIZZA_CORE_API_BASE_URL = '';
// Keep collection disabled until the API, CORS, migration, and staging checks are complete.
window.WHIZZA_SURVEY_ENABLED = false;
// Stress-test / calculator usage telemetry. On by default so no session goes unlogged;
// it posts only when a reachable API base (or same-origin /api proxy) exists, and fails
// silently otherwise. Set to false only to explicitly opt a build out of telemetry.
window.WHIZZA_TELEMETRY_ENABLED = true;
