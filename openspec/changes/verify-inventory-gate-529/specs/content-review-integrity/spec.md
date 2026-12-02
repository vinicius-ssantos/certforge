## ADDED Requirements

### Requirement: Inventory merge preflight SHALL fail closed on stale or untrusted evidence

The #529 inventory preflight SHALL use an independently trusted immutable verifier and SHALL check the pinned repository, PR, base, head, inventory file set, successful required checks and their GitHub provenance. It SHALL reject stale or ambiguous evidence and SHALL NOT claim semantic editorial review or enforce branch protection.

#### Scenario: Check missing or not successful

- **GIVEN** a required check is missing, skipped, cancelled, failing or ambiguous
- **WHEN** inventory evidence is qualified
- **THEN** the preflight fails without approving or merging the PR

#### Scenario: PR changes trusted criteria

- **GIVEN** the inventory PR changes a workflow or file outside its pinned allowlist
- **WHEN** its evidence is qualified
- **THEN** the preflight refuses it pending a new trusted validation

#### Scenario: Exact inventory checks succeed

- **GIVEN** current PR and main match the pinned head and base and the required checks have valid provenance and success
- **WHEN** the preflight completes
- **THEN** it reports observable check identifiers and explicitly leaves editorial and learner verification open
