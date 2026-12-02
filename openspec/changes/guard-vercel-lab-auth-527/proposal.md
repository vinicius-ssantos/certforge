## Why

#527 records a missing Vercel credential reaching the provider as HTTP 403 and a generic learner HTTP 500. Spring supports the settings but release Compose does not forward them.

## What changes

Forward orchestrator credentials for release/review only, report missing setting names at startup, refuse unconfigured requests locally, sanitize provider errors, clean up allocated sessions on startup failure, and give learners a translated recovery message. Preserve Kubernetes routing (#388).

## Non-goals

Provisioning live credentials, changing provider API or executing real labs without authorization are not included.
