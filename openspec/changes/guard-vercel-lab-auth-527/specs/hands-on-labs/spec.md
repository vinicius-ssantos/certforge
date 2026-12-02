## ADDED Requirements

### Requirement: Vercel lab startup SHALL fail safely without valid configuration

The backend SHALL hold runtime credentials, diagnose absent settings by name, refuse unconfigured creation locally, sanitize provider errors and give actionable learner guidance. Failed startup after allocation SHALL attempt cleanup. Core study and other lab engines SHALL remain independent.

#### Scenario: Missing credentials

- **WHEN** a learner starts a Vercel-backed lab with an absent or blank required setting
- **THEN** the backend returns a stable service-unavailable problem without contacting the provider

#### Scenario: Rejected provider authentication

- **WHEN** the provider returns HTTP 401 or 403
- **THEN** the learner sees safe recovery guidance and the operator sees a sanitized diagnostic

#### Scenario: Failure after allocation

- **WHEN** provisioning or opening the terminal fails after a provider session is allocated
- **THEN** the orchestrator attempts to stop that session and does not register it as started
