## Implementation

- [x] Trace missing Compose environment injection and forward required settings.
- [x] Guard missing configuration and sanitize provider errors with startup diagnostic.
- [x] Attempt cleanup after partial startup and provide translated learner guidance.
- [x] Document operator configuration without credentials.
- [x] Local Maven verify/PMD (34 tests), frontend labs/i18n (22 tests), lint/types/build/budget, OpenSpec strict 22/22, Compose release/E2E/demo isolation with synthetic settings. No live provider invocation.
- [ ] Qualify exact-head CI and independent review, then merge.
- [ ] Provision authorized runtime credentials and verify live Vercel session isolation; keep #527 open until confirmed.
