## ADDED Requirements

### Requirement: General practice size SHALL match available published content
General-track availability SHALL expose the published eligible count and a recommended count bounded by the server's default and maximum session sizes. The learner SHALL see both counts for nonempty topics and request that recommended count explicitly. Zero or unknown availability SHALL NOT start a session. A stale-count conflict SHALL refresh availability without automatically creating another session. Certification and mock session semantics SHALL remain unchanged.

#### Scenario: A partially populated general topic
- **WHEN** five questions are published and the default is ten
- **THEN** practice displays five available and requests five questions

#### Scenario: Coverage changes after rendering
- **WHEN** a start request conflicts because fewer questions are eligible
- **THEN** refresh the counts and require another learner action
