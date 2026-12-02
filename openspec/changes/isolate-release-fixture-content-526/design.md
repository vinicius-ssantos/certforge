## Design

Known markers are matched consistently in Java and PostgreSQL for prompt, overall explanation, difficulty rationale, objective key/title and provider version. Legitimate discussions of testing and fixtures are not rejected just for using those words. The default denies fixtures; only disposable CI/E2E and the isolated demo explicitly opt in. Publication uses a shared path for human and AI approvals.

Startup checks run after database initialization in the owning modules and reject the database without changing records. Historical/deprecated fixture revisions are included because study history can reference them. This is a conservative release admission decision: contaminated installations are unavailable until their data are qualified or replaced by a separate clean installation. No automatic deprecation, deletion, rewrite, or approval is performed. See docs/engineering/release-fixture-isolation.md.

The historical release volume is not modified by this change. The CI negative check uses its disposable E2E database.
