# Release fixture isolation and recovery (#526)

## Root cause

The audit on 2026-11-29 found 147 question records in the persistent :8081 release database; 125 matched broad fixture-like markers. Earlier E2E scripts seeded that database, and the old `just demo` used the release project. The PostgreSQL volume survives normal restarts. E2E objective snapshots can also misrepresent exam coverage. The broad count is audit evidence, not a precise count produced by the new reserved-marker policy.

## Supported installations

| Purpose | Project | Web / backend | Fixture mode |
|---|---|---|---|
| Release | certforge-release | 8081 / 8080 | denied |
| Review | certforge-review | 8082 / 8085 | denied |
| Disposable E2E | certforge-e2e | 8083 / 8086 | explicitly enabled |
| Local demo | certforge-demo | 8084 / 8087 | explicitly enabled, loopback |

`just demo` no longer starts the release project. `just demo-down` preserves the demo volume. `just baseline` requires the disposable E2E stack; run `just e2e-release` before it. Hosted CI may use its own disposable ports. Do not reuse release volumes with fixture-enabled configuration. Port restrictions supplement, but do not prove, the identity of the server behind a port.

## Failure and safe handling

Strict startup rejects known synthetic markers in published or historically published question revisions, or synthetic objective snapshots/keys/titles. Application publication and objective recording reject known markers with HTTP 409 `fixture_content_forbidden`. This does not classify unmarked synthetic or technically incorrect content; editorial review is still required. Direct out-of-band database writes are not a supported publication path.

If startup refuses the database:

1. Stop routing learners to that installation. Preserve the volume and take a verified backup using the documented backup procedures. Do not run `just reset`, `down -v`, destructive SQL, or switch on fixture mode to serve the release.
2. Inventory affected records on a restored, isolated copy. Distinguish known synthetic questions/objectives from authentic material and dependent history. Retain the original volume and backup; no automatic deletion, reassignment, deprecation or migration of learner/editorial records is included.
3. Provision a separate clean release database/Compose project with strict mode and distinct ports/volume. Import only validated authored material through the existing approval workflow; do not invent reviewer approvals. Verify the real learner catalogue, topic, practice question and answer feedback and retain evidence.
4. If existing learner/editorial history must be retained in the serving installation, design and qualify an explicit recovery/migration procedure on the copy before switching traffic. Deprecation alone is insufficient because immutable historical question snapshots remain readable. Switch traffic only after recovery and data reconciliation have been accepted.

CI starts a fresh strict release, runs ordinary checks, uses a disposable fixture-enabled database for E2E, then restarts that same disposable app in strict mode and requires a nonzero exit with the expected diagnostic. This does not mutate the user's local release volume or certify the actual learner dataset.
