## ADDED Requirements

### Requirement: Published bank audit SHALL distinguish inventory from technical review
A published-bank audit SHALL identify every revision and source candidate, record content drift, review-record status and evidence gaps separately from semantic review and learner verification. It SHALL NOT claim approval from structure checks or source equality alone. Export SHALL exclude account and learner-session data.

#### Scenario: Published text matches the current approved source
- **WHEN** the canonical editorial fields match a source with current recorded approval
- **THEN** mark source reconciliation complete while leaving new semantic review and learner verification pending

#### Scenario: Published content differs from corrected source
- **WHEN** a published revision differs from the current source
- **THEN** record the affected fields and block its audit acceptance until correction and re-review
