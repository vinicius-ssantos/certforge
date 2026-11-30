## ADDED Requirements

### Requirement: In-progress mock question controls and response status
The learner interface SHALL expose the current question, remaining time and question map while preserving the existing assessment rules.

#### Scenario: Close the mobile question map
- **WHEN** the learner dismisses the map
- **THEN** focus returns to the map trigger

#### Scenario: Save an in-progress response
- **WHEN** the learner selects and saves a response
- **THEN** the UI distinguishes an unsaved selection, a pending save and a confirmed save, including after auto-advance

#### Scenario: Save fails
- **WHEN** saving a response fails while the question remains answerable
- **THEN** the UI identifies the failure, retains the selection and offers another save attempt.
