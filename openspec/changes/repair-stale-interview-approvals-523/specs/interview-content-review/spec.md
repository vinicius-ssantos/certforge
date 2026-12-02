## ADDED Requirements

### Requirement: Disputed interview approvals SHALL be withdrawn before re-review

The two interview questions identified in PR #523 SHALL retain keys D and A and explain insertion hash storage and serializable isolation accurately. Their obsolete approved records SHALL be withdrawn until independent review binds to the corrected content. Unrelated approvals and the DRAFT pack manifest SHALL remain unchanged.

#### Scenario: Obsolete approvals discovered in main

- **GIVEN** the two contested question digests were approved in main before their source explanations were corrected
- **WHEN** the source repair is recorded
- **THEN** the two obsolete approval records are absent and no new approval is created

#### Scenario: Subsequent approval

- **GIVEN** the corrected questions await review
- **THEN** only independent content-bound review of the corrected source can approve them again
