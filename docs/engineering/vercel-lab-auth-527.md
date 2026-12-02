# Vercel-backed lab authentication (#527)

The audit showed a downstream 403 because the backend had no Vercel environment settings. Spring already reads VERCEL_TOKEN, VERCEL_TEAM_ID and VERCEL_PROJECT_ID; release Compose previously did not forward them. Release and review use the same Compose base file, and now pass all three into the backend only. Demo/E2E explicitly clear them. Do not use live provider credentials in automated tests.

Configure the three values in the authorized deployment secret store or a protected local environment (never commit them, paste them into chat, or log docker compose config/inspect output containing secret values). Use credentials authorized for the dedicated Vercel project/team, not unrelated account tokens. Recreate the backend in the selected environment once configured; do not restart or alter the learner database. A startup warning names only missing settings. Global readiness remains independent of optional labs.

Without configuration, a Vercel-backed start fails locally with 503 lab_sandbox_unavailable; rejected upstream HTTP status is logged without provider body or credential values. Learners receive a localized recovery message and request reference. If a VM was allocated and provisioning fails, the orchestrator attempts stop; provider TTL remains the fallback if stop fails.

Current catalog: Docker multi-stage is the only Vercel-backed lab. Readiness probe and service selector remain on their separately tracked engine (#388). The next live verification requires valid authorized credentials and a dedicated non-production provider project: create two independent sessions, confirm deny-all egress and nonpersistent settings, verify terminal/grade and stop, and confirm no secret reaches the guest. Record only sanitized evidence and session lifecycle results. No real cloud invocation, credential provisioning, deployment or learner execution is implied by mocked tests.

The local host environment inspected on 2026-12-02 had none of the three required settings; no credentials were retrieved or created.
