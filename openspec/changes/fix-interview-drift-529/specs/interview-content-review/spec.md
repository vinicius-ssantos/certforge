## ADDED Requirements

### Requirement: Two drift questions SHALL describe their mechanisms accurately

The generated-id question SHALL distinguish stored and lookup hashes without requiring different bucket indices. The lost-update question SHALL specify the transaction schedule and identify the unprotected read-modify-write. Their answer keys SHALL remain D and A and source approvals SHALL remain withdrawn pending independent review.

#### Scenario: Hash changes but bucket index collides

- **GIVEN** an element's insertion and lookup hashes differ but select the same bucket in OpenJDK 21
- **WHEN** the set is queried after its key changes
- **THEN** the explanation does not claim that a different bucket is necessary

#### Scenario: Concurrent withdrawals read the same balance

- **GIVEN** two separate transactions read 100 before either writes and each saves 50
- **WHEN** both commit without conflict detection across the read-modify-write
- **THEN** the question identifies the lost update and retains answer A
