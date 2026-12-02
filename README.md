# CertForge

**English** | [Português (Brasil)](README.pt-BR.md)

> Adaptive and verifiable preparation for Java certifications and technical interviews.

CertForge is an open-source learning platform for software engineers who want deliberate practice, reviewed technical content, explainable progress, and evidence-based preparation.

The first committed product scope remains Java certification preparation, beginning with Oracle Java SE 21 Developer content. The product direction now also includes technical interview preparation, but interview capabilities are explicitly deferred until the Study Core is proven.

## Why CertForge exists

Traditional quiz applications usually measure whether a learner selected the expected option. CertForge is intended to go further by recording the reasoning context around each attempt, identifying recurring weaknesses, scheduling targeted reviews, supporting richer technical questions, and eventually validating Java snippets in an isolated execution environment.

The product is guided by five principles:

1. **Learning value before feature count.** Every release must provide a usable study capability.
2. **Authorial and reviewable content.** Exam dumps, leaked questions, and copied interview banks are not accepted.
3. **Deterministic correctness first.** Compilation, execution, tests, reviewed answers, and explicit evaluation criteria take precedence over AI-generated judgment.
4. **Progress must be explainable.** Readiness indicators must be derived from visible evidence.
5. **Security is architectural.** Future code execution will be isolated from the main application and its data.

## Release strategy

| Release | Name | User outcome |
|---|---|---|
| `v0.1.0` | Study Core | Study curated questions and track progress by topic |
| `v0.2.0` | Adaptive Review | Revisit mistakes through a confidence-aware review queue |
| `v0.3.0` | Mock Exams and Portuguese | Complete timed simulations and receive weakness reports |
| `v0.4.0` | Code Analysis | Practice compilation, runtime, and output reasoning questions |
| `v0.5.0` | Secure Java Runner | Compile and execute snippets in an isolated service |
| `v0.6.0` | Study Planner | Receive evidence-based study plans and readiness forecasts |
| `v0.7.0` | AI Study Assistant | Use AI for supplementary explanations and practice generation |

Releases through `v0.4.0` are published on GitHub. Later releases remain product hypotheses.

Interview Prep is a parallel future product direction, not part of `v0.1.0` and not automatically assigned to one of the numbered releases above. Its design must reuse proven study primitives without weakening certification-specific correctness or scope discipline.

## Initial architecture direction

CertForge starts as a modular monolith with clear domain boundaries:

- identity and access;
- preparation catalog;
- question bank;
- study sessions;
- attempts and progress;
- administration and editorial workflow.

The first catalog profile is Java certification. Future interview tracks may reuse the same topic and study foundations while retaining interview-specific evaluation rules.

The initial source of truth will be PostgreSQL. A future Java runner will be deployed as a separate, restricted service and will not receive direct database credentials.

## Documentation

- Also available in [Brazilian Portuguese](docs-pt-br/README.md)
- [Product vision](docs/product/vision.md)
- [Scope and non-goals](docs/product/scope-and-non-goals.md)
- [Content policy](docs/product/content-policy.md)
- [Interview Prep direction](docs/product/interview-prep.md)
- [Release roadmap](docs/roadmap/releases.md)
- [`v0.1.0` Study Core](docs/roadmap/v0.1-study-core.md)
- [Architecture overview](docs/architecture/overview.md)
- [Initial domain model](docs/architecture/domain-model.md)
- [Identity and access](docs/architecture/identity-and-access.md)
- [Preparation catalog](docs/architecture/preparation-catalog.md)
- [Question bank](docs/architecture/question-bank.md)
- [Study sessions](docs/architecture/study-sessions.md)
- [Answer submission](docs/architecture/answer-submission.md)
- [History and progress](docs/architecture/history-and-progress.md)
- [Content authoring and import](docs/engineering/content-authoring.md)
- [Operations and incident triage](docs/engineering/operations.md)
- [Release environment](docs/engineering/release-environment.md)
- [Web interface guidelines](docs/engineering/web-ui-guidelines.md)
- [OpenSpec change workflow](docs/engineering/openspec-workflow.md)
- [`v0.1.0` demonstration scripts](docs/release/demo-scripts.md)
- [`v0.1.0` release notes (draft)](docs/release/v0.1.0-release-notes.md)
- [`v0.1.0` readiness review](docs/release/v0.1.0-readiness.md)
- [Security and threat model](docs/architecture/threat-model.md)
- [Architecture decisions](docs/adr/README.md)

## Project status

**`v0.4.0` Code Analysis is the latest published GitHub release.** Completed timed mock reviews show prevalidated Java source and recorded output beside authored explanations. Active mocks still conceal solution material. Navigation, mobile presentation and keyboard accessibility have also improved.

See the [GitHub release](https://github.com/vinicius-ssantos/certforge/releases/tag/v0.4.0), [historical readiness review](docs/release/v0.4.0-readiness.md) and [release notes](docs/release/v0.4.0-release-notes.md). The GitHub release does not establish the state of any production deployment.


### Try it

You need Docker, and [just](https://github.com/casey/just) if you want the short form.

For **review without fictional fixtures**, run `just review` and open `http://127.0.0.1:8082`. This uses a distinct empty-on-first-run project/volume, leaving the existing `:8081` release data untouched; no questions are seeded automatically. Use the editorial workflow with `WEB_URL=http://127.0.0.1:8082` to publish **only content with recorded approval**. Stop it with `just review-down` (the review data remains).

Never run browser E2E tests against the learner's release/review databases. `just e2e-release` uses a distinct test volume and `http://127.0.0.1:8083`. `just up` preserves the existing `:8081` volume but refuses startup when published fixture content or synthetic exam objectives are detected. See the [recovery procedure](docs/engineering/release-fixture-isolation.md); do not reset the volume. Changing the UI locale does not translate authored question text.


```sh
just demo          # builds, starts, and publishes ten clearly labelled demo questions
```

The isolated demo is at `http://localhost:8084`; sign in as `admin@example.com` with `a long local password`. `just` on its own lists everything else: `just down`, `just logs app`, `just check`, `just verify`. On Windows the recipes run under Git Bash, which the `justfile` names outright because `bash` on the PATH there is usually the WSL launcher, and a WSL distribution has no Docker unless its integration is on.

Without `just`, the same thing:

```sh
export DB_PASSWORD=local-only-password BOOTSTRAP_ADMIN_EMAIL=admin@example.com BOOTSTRAP_ADMIN_PASSWORD='a long local password'
WEB_PORT=8084 APP_PORT=8087 docker compose -p certforge-demo -f compose.release.yaml -f compose.demo.yaml up --build -d
node deploy/seed-demo.mjs --url http://127.0.0.1:8084       # isolated demo only
```

Those demo questions say in their own text that they are demo data. For the real pack — twenty reviewed Java SE 21 questions — two more commands take it through the real editorial workflow:

```sh
just reviewer reviewer@example.com 'a long password'   # once: approval needs a second account
just publish-content reviewer@example.com 'a long password'
```

That publishes only what the recorded [technical review](content/java-se-21/review.json) still covers, and holds back anything edited since; it never invents the reviewer it records. The [demonstration scripts](docs/release/demo-scripts.md) walk the whole product. For development rather than a release-like run, see [backend bootstrap](docs/engineering/backend-bootstrap.md) and `web/README.md`; the build uses the Maven wrapper (`./mvnw`), so Maven need not be installed.

## Contributing

The project is being established incrementally. See [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Published learning content must follow the authorial-content and technical-review rules defined in the content policy.

## Security

Do not report security vulnerabilities through public issues. Follow [SECURITY.md](SECURITY.md).

## License

Licensed under the Apache License 2.0.
