## Why

Issue #526 found demo and E2E content in the persistent release volume, including synthetic exam objectives. The old demo recipe reused the release installation; older E2E runs also used that volume. Isolation alone does not repair historical contamination.

## What changes

- Reject known seed markers at ordinary and AI publication and when recording exam objectives in normal installations.
- Refuse startup on a database containing known fixture revisions with a publication history or synthetic objective snapshots/keys.
- Use a separate local demo project; restrict seed and baseline commands to the intended environments.
- Validate clean and contaminated startup in CI; preserve existing databases without deletion or rewriting.

## Non-goals

This is a reserved-marker policy, not a proof of the authenticity of arbitrary authored content. Live data recovery and learner browser acceptance are separate, explicit actions tracked by #526.
