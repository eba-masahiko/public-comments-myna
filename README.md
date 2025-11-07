# Authenticated Public Comments + Voting (マイナ連携) - Full Prototype (All-in)

This repository is a development prototype that bundles:
- Backend: Express server with Postgres, JWT demo auth, input validation, rate limiting, security middleware.
- Frontend: React skeleton (ThemeProvider, multiple themes incl. dark/sepia/contrast, vertical mode, speech, AI assist placeholders, i18n scaffold).
- Voting: client-side WebCrypto demo for keygen/encrypt (placeholder). Designed to be replaced with an audited E2E library (Helios).
- Admin: accessible admin UI with voice navigation, AI assistance stubs, keyboard shortcuts.
- Security: expanded SECURITY_REVIEW.md, migration scripts, anonymized export.

**IMPORTANT:** This is a prototype. Do NOT use in production or for real elections without legal approvals, external audits, and full cryptographic integration.

Run with Docker Compose (demo):
1. `docker-compose up --build`
2. `docker-compose exec backend node migrate.js`

## Helios Integration Added

This release adds Helios integration scaffolding:
- scripts/setup_helios.sh to help install Helios (attempts but may require manual steps)
- scripts/helios_adapter.py wrapper for common Helios operations if Helios CLI is installed
- e2e/README_HELIOS.md with integration guidance
- frontend page HeliosIntegration.jsx for admin upload of Helios ciphertexts
- backend endpoints: /admin/e2e/upload, /elections/:slug/e2e_submit, /elections/:slug/e2e_publish

Note: Helios itself is an external project; follow its upstream docs for full secure deployment.
