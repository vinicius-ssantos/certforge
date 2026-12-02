# CertForge task runner. `just` on its own lists everything.
#
# The secrets below are for a throwaway local stack and nothing else. A real deployment sets its own
# and never takes them from a file in the repository, which is why compose.release.yaml refuses to
# start without DB_PASSWORD rather than defaulting it.

set shell := ["bash", "-uc"]

# On Windows, `bash` on the PATH is usually the WSL launcher, and a WSL distribution has no Docker
# unless its integration is switched on. The recipes want Git Bash, so it is named outright. If Git
# is installed somewhere else, pass the path once:
#     just --shell "D:/Git/bin/bash.exe" --shell-arg -uc demo
# This setting only takes literal values, so it cannot read that path from the environment.
set windows-shell := ["C:/Program Files/Git/bin/bash.exe", "-uc"]

export DB_PASSWORD := env_var_or_default("DB_PASSWORD", "local-only-password")
export BOOTSTRAP_ADMIN_EMAIL := env_var_or_default("BOOTSTRAP_ADMIN_EMAIL", "admin@example.com")
export BOOTSTRAP_ADMIN_PASSWORD := env_var_or_default("BOOTSTRAP_ADMIN_PASSWORD", "a long local password")

web_url := env_var_or_default("WEB_URL", "http://localhost:8081")
backend_url := env_var_or_default("BACKEND_URL", "http://localhost:8080")

# Distinct project names, so the release stack and the development database never recreate each
# other's containers (a plain `docker compose` would take the directory name and collide).
dev := "docker compose -p certforge-dev"
release := "docker compose -p certforge-release -f compose.release.yaml"
# Demonstration has its own database and loopback web port.
demo_stack := "WEB_PORT=8084 APP_PORT=8087 docker compose -p certforge-demo -f compose.release.yaml -f compose.demo.yaml"
# Separate named projects and volumes: E2E fixtures never reach release/review data.
review_stack := "WEB_PORT=8082 APP_PORT=8085 docker compose -p certforge-review -f compose.release.yaml"
e2e_stack := "WEB_PORT=8083 APP_PORT=8086 docker compose -p certforge-e2e -f compose.release.yaml -f compose.e2e.yaml"

_default:
    @just --list --unsorted

# ---- running it ------------------------------------------------------------------------------

# Build and start the whole thing (web, backend, PostgreSQL), then wait until it is ready.
[group('run')]
up:
    {{release}} up --build -d
    @just _wait
    @echo "CertForge is at {{web_url}} - publish reviewed content through the editorial workflow"

# An isolated, clean review installation with its own volume on :8082 (not :8081).
# No demo questions or E2E fixtures are seeded. Existing release data stays untouched.
[group('run')]
review:
    {{review_stack}} up --build -d
    @just _wait http://127.0.0.1:8085
    @echo "Isolated review environment: http://localhost:8082 (no sample content seeded)"

[group('run')]
review-down:
    {{review_stack}} down

# Start it and publish ten clearly labelled demo questions, so there is something to practise on.
[group('run')]
demo:
    {{demo_stack}} up --build -d
    @just _wait http://127.0.0.1:8087
    node deploy/seed-demo.mjs --url http://127.0.0.1:8084
    @echo "Isolated demonstration: http://127.0.0.1:8084"

[group('run')]
demo-down:
    {{demo_stack}} down

# Stop it and keep the data.
[group('run')]
down:
    {{release}} down

# Stop it and delete the data, so the next start is a fresh database.
[group('run')]
reset:
    {{release}} down -v

# Follow the logs, of everything or of one service: just logs app
[group('run')]
logs service="":
    {{release}} logs -f {{service}}

# What is running.
[group('run')]
ps:
    {{release}} ps

_wait url=backend_url:
    @for attempt in $(seq 1 90); do \
        if curl -sf {{url}}/actuator/health/readiness > /dev/null; then exit 0; fi; \
        sleep 2; \
    done; \
    echo "the backend did not become ready; try: just logs app"; exit 1

# Maven, on the JDK the build requires. The pom pins the build to JDK 25, so a machine whose
# JAVA_HOME is a different major fails the enforcer; rather than skipping that rule, this looks for
# an installed 25. Set CERTFORGE_JAVA_HOME to choose one yourself.
_mvn +args:
    #!/usr/bin/env bash
    set -euo pipefail
    home="${CERTFORGE_JAVA_HOME:-}"
    if [ -z "$home" ] && ! "${JAVA_HOME:-/nonexistent}/bin/java" -version 2>&1 | grep -q '"25'; then
        home="$(ls -d "$HOME"/.jdks/*25* /usr/lib/jvm/*25* \
            /Library/Java/JavaVirtualMachines/*25*/Contents/Home 2>/dev/null | head -1 || true)"
        if [ -z "$home" ]; then
            echo "This build needs JDK 25. Install one, or set CERTFORGE_JAVA_HOME." >&2
        fi
    fi
    if [ -n "$home" ]; then export JAVA_HOME="$home"; fi
    ./mvnw {{args}}

# ---- developing ------------------------------------------------------------------------------

# PostgreSQL on its own, for running the backend and the web app from source.
[group('develop')]
db:
    {{dev}} up -d postgres

# The backend from source, against `just db`. Ctrl-C stops it.
[group('develop')]
backend: db
    @just _mvn --batch-mode spring-boot:run

# The web app from source, with hot reload, against the backend on :8080.
[group('develop')]
web:
    cd web && npm install && npm run dev

# ---- checking the code -----------------------------------------------------------------------

# Everything CI runs that does not need Docker images: the content checks, the backend suite and
# all the web checks. The content checks come first because they take under a second and they are
# the ones that used to fail only in CI, this recipe having never run them.
[group('check')]
check: test-content test-backend test-web lint typecheck contract-check budget

# The content pack checks: manifests, the editorial adapter, recorded human reviews, pack quality,
# what each question evidences and the Dockerfiles, Compose files and manifests embedded in question
# text. Every content test, by glob: the list used to be written out here and again in ci.yml, and a
# new file added to one of them was a check CI did not run.
[group('check')]
test-content:
    node --test content/*.test.mjs

# The backend suite, on PostgreSQL in Testcontainers.
[group('check')]
test-backend:
    @just _mvn --batch-mode --no-transfer-progress verify

# The web unit tests.
[group('check')]
test-web:
    cd web && npm run test

# ESLint, including the accessibility rules.
[group('check')]
lint:
    cd web && npm run lint

# The generated API types against the contract they are generated from.
#
# CI runs this and `just check` did not, so a stale src/api/schema.d.ts passed every local check and
# failed the web job — three times in one day, each time after a `just contract` whose own failure
# went unnoticed. The fast gate now covers it: the point of the fast gate is that passing it means
# something.
[group('check')]
contract-check:
    cd web && npm run api:check

# TypeScript, for the app and for the browser tests.
[group('check')]
typecheck:
    cd web && npm run typecheck

# The size of what the browser downloads, against its budget.
[group('check')]
budget:
    cd web && npm run build && npm run budget

# Local browser tests use only the dedicated disposable E2E project. Never seed the release volume.
#
# The suite signs in as an administrator to write the questions it then practises on, and it takes
# that account from E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD, falling back to an account of its own
# invention. The stack these recipes start bootstraps the administrator declared at the top of this
# file instead, so the first thing either recipe did was fail to log in, before a single test ran.
# CI never noticed: the workflow sets BOOTSTRAP_ADMIN_* to the suite's own defaults and calls npm
# directly, so the recipe that exists to run what CI runs could not run at all. These now tell the
# suite which administrator the stack has, whichever one you chose.
[group('check')]
e2e: e2e-release

# The browser tests against the release images, which is what CI does.
[group('check')]
e2e-release:
    {{e2e_stack}} up --build -d
    @just _wait http://127.0.0.1:8086
    cd web && npm run build && E2E_BASE_URL=http://127.0.0.1:8083 E2E_API_URL=http://127.0.0.1:8086 CERTFORGE_E2E_DISPOSABLE=1 \
        E2E_ADMIN_EMAIL="$BOOTSTRAP_ADMIN_EMAIL" E2E_ADMIN_PASSWORD="$BOOTSTRAP_ADMIN_PASSWORD" \
        npm run e2e

# ---- checking a running stack ----------------------------------------------------------------

# Security headers, hidden operations endpoints, the error contract and rate-limit trust.
[group('inspect')]
verify:
    bash deploy/verify-release.sh {{web_url}} {{backend_url}}

# Errors, metric labels and logs, after traffic has gone through.
[group('inspect')]
verify-privacy:
    mkdir -p target
    {{release}} logs --no-color app > target/app.log
    E2E_BASE_URL={{web_url}} node deploy/verify-privacy.mjs --logs target/app.log

# How long the primary flows take for one learner, against their budgets.
[group('inspect')]
baseline rounds="20":
    node deploy/measure-baseline.mjs --web http://127.0.0.1:8083 --rounds {{rounds}}

# Back the database up, restore it into a new PostgreSQL and compare every table.
[group('inspect')]
rehearse-restore:
    bash deploy/rehearse-restore.sh -p certforge-release -f compose.release.yaml

# CI always builds from scratch, so a cached build here can report a package that a fresh one would
# have upgraded away: `just scan fresh` rebuilds without the cache and is what matches CI.
# MSYS_NO_PATHCONV keeps Git Bash on Windows from rewriting the container paths into Windows ones;
# it means nothing on other systems.
# Known vulnerabilities in the two images, as CI fails on them.
[group('inspect')]
scan fresh="":
    {{release}} build {{ if fresh != "" { "--no-cache --pull" } else { "" } }}
    for image in certforge-release-app certforge-release-web; do \
        MSYS_NO_PATHCONV=1 docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
            aquasec/trivy:0.74.0 image \
            --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$image"; \
    done

# Secrets in the whole git history.
[group('inspect')]
scan-secrets:
    MSYS_NO_PATHCONV=1 docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:v8.30.1 detect \
        --source /repo --config /repo/.gitleaks.toml --no-banner --redact

# ---- content and contract --------------------------------------------------------------------

# Record your verdict for one question, with the digest computed from the question as it stands,
# then rebuild the packet CI compares against. The verdict is yours and has no default: this
# writes a decision down, it never makes one.
#     just record-review t03-sealed-permits APPROVED
[group('content')]
record-review question verdict pack="content/java-se-21":
    node content/record-review.mjs --pack {{pack}} --question {{question}} --verdict {{verdict}}
    node content/build-review-packet.mjs

# Rebuild the packet a technical reviewer works from, after changing the question pack.
[group('content')]
review-packet:
    node content/build-review-packet.mjs

# The shortest set of reviews that would make a mock exam startable, and which questions to read
# first. It selects; it reviews nothing.
[group('content')]
mock-shortlist:
    node content/build-mock-shortlist.mjs

# Every certification question's claimed objective beside the verified source for its exam, and
# which objectives no question claims yet. It juxtaposes; it verifies nothing (#177).
[group('content')]
certification-source-packet:
    node content/build-certification-source-packet.mjs

# Import the real question pack as drafts awaiting review. It publishes nothing.
[group('content')]
import-content email password:
    java content/ContentImporter.java --base-url {{backend_url}} --email {{ quote(email) }} --password {{ quote(password) }}

# Choose a real person: they carry reviews of record. This is how a single maintainer gets the
# second account the editorial workflow needs.
# Give an account the REVIEWER role, creating the account if it does not exist yet.
[group('content')]
reviewer email password:
    node deploy/grant-reviewer.mjs --url {{web_url}} --email {{ quote(email) }} --password {{ quote(password) }}

# It carries the verdict recorded in the pack's review.json, holds back any question that record no
# longer covers, and never invents the reviewer: pass an account from `just reviewer`.
# Publish the reviewed question pack through the real editorial workflow.
[group('content')]
publish-content reviewer_email reviewer_password:
    node deploy/publish-pack.mjs --url {{web_url}} --reviewer-email {{ quote(reviewer_email) }} --reviewer-password {{ quote(reviewer_password) }}

# Give an account the AI_REVIEWER role (ADR 0022, ADR 0023), creating it if it does not exist yet.
[group('content')]
grant-ai-reviewer email password:
    node deploy/grant-ai-reviewer.mjs --url {{web_url}} --email {{ quote(email) }} --password {{ quote(password) }}

# Publishes only the questions review.json marks as AI-reviewed (ADR 0023), through a single
# ai-approve call per question, and leaves any human-approved questions in the same pack untouched
# (--ai-reviewed-only): it never needs a human reviewer's credentials to clear a check for work it
# is not doing. Final, not provisional (ADR 0025): there is no confirmation step left to wait on.
[group('content')]
publish-content-ai ai_reviewer_email ai_reviewer_password:
    node deploy/publish-pack.mjs --url {{web_url}} --ai-reviewed-only --ai-reviewer-email {{ quote(ai_reviewer_email) }} --ai-reviewer-password {{ quote(ai_reviewer_password) }}

# A manifest pack's (AWS/Terraform/CNCF/infrastructure-devops-foundations) counterpart to
# publish-content-ai: carries the AI-reviewer verdicts content/record-ai-review.mjs recorded in
# `pack`'s review.json (ADR 0022-0026), through the same single ai-approve call per question.
# Publishing still needs its track version activated first -- a separate, deliberate decision --
# or every question is held back with topic_not_active.
[group('content')]
publish-manifest-pack-ai pack ai_reviewer_email ai_reviewer_password:
    node deploy/publish-manifest-pack.mjs --url {{web_url}} --pack {{ quote(pack) }} --ai-reviewer-email {{ quote(ai_reviewer_email) }} --ai-reviewer-password {{ quote(ai_reviewer_password) }}

# Regenerate the API contract from the backend and the types the web app is built against.
[group('content')]
contract:
    @just _mvn --batch-mode --no-transfer-progress -Dtest=NoSuchTest -Dit.test=OpenApiContractIT -Dopenapi.update=true -Dsurefire.failIfNoSpecifiedTests=false -DfailIfNoTests=false verify
    cd web && npm run api:generate

# The PNGs this writes are committed, so run it against the end-to-end test stack, whose questions
# are the suite's own fixtures. Never run it against an instance holding content/private/ material:
# a screenshot of a licensed question is a copy of it, in a public repository, in a form no text
# search will find.
# Recapture the screenshots in the demonstration scripts, against a running test stack.
[group('content')]
screenshots:
    {{e2e_stack}} up --build -d
    @just _wait http://127.0.0.1:8086
    cd web && CAPTURE=1 E2E_BASE_URL=http://127.0.0.1:8083 E2E_API_URL=http://127.0.0.1:8086 CERTFORGE_E2E_DISPOSABLE=1 \
        E2E_ADMIN_EMAIL="$BOOTSTRAP_ADMIN_EMAIL" E2E_ADMIN_PASSWORD="$BOOTSTRAP_ADMIN_PASSWORD" \
        npx playwright test e2e/screenshots.spec.ts --project desktop

# Format the Java sources, as the build requires.
[group('content')]
format:
    @just _mvn --batch-mode --no-transfer-progress spotless:apply
