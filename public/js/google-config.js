/**
 * Paste your OAuth 2.0 Web Client ID (Google Cloud Console → Credentials).
 * Format: xxxxxx-xxxx.apps.googleusercontent.com
 *
 * Add every origin you test from under "Authorized JavaScript origins"
 * (e.g. http://localhost:3000 including the port — no trailing slash).
 *
 * This ID is shipped to the browser in any SPA OAuth flow; restrictions in
 * Google Cloud (origins / consent screen) are what contain abuse.
 *
 * Optionally sync the same value into repo-root .env as GOOGLE_WEB_CLIENT_ID for docs/tooling only.
 */
window.NEO_GOOGLE_CLIENT_ID = "";
