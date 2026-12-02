## Design

A read-only anonymous GET /api/auth/support returns only a validated HTTPS URL or simple mailto address, or null. It accepts no account input, is not cached, and never returns invalid configuration. The backend warns by setting name only. The UI queries the same-origin API and distinguishes network failures from missing configuration. Demo/E2E clear the setting. Replace VITE_SUPPORT_URL with CERTFORGE_SUPPORT_URL at runtime; no rebuild. No password-reset endpoint, email sender, or account mutation is added.
