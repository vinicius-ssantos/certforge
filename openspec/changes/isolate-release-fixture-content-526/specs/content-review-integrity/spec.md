## ADDED Requirements

### Requirement: Learner release content SHALL exclude reserved synthetic fixtures

Normal installations SHALL reject known demonstration and test-seed markers when publishing questions or setting exam objectives. Database admission SHALL fail when known synthetic published content or objective data remain, including historical published question revisions. Existing records SHALL NOT be silently deleted or rewritten. Explicit fixture mode SHALL be confined by supported workflows to isolated demo and disposable test installations.

#### Scenario: A fixture reaches editorial publication
- **WHEN** a normal installation attempts to publish a revision with a known synthetic marker through either publication path
- **THEN** publication is refused and the revision is not eligible for learner study

#### Scenario: A contaminated database is reused
- **WHEN** the normal application starts with known published fixtures or synthetic exam objectives
- **THEN** startup fails without deleting or rewriting existing records

#### Scenario: A demo or E2E run is requested
- **WHEN** the supported demo or E2E workflow runs
- **THEN** its fixture-enabled database is isolated from the persistent learner release and review databases
