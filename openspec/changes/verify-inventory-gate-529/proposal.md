## Why

The owner permits verifiable automated or AI validation instead of mandatory independent PR review for the #529 inventory. The inventory PR's checklist asks for exact-head CI/review but does not prescribe a specific independent reviewer. Its semantic editorial work is separate and remains open.

## What changes

- Add a read-only, narrowly pinned preflight for PR #546, checking GitHub provenance, all eight observed checks and the exact inventory file set.
- Document the evidence, trusted bootstrap and operational limitations. No branch protection or ruleset is changed, and no merge or editorial approval is performed.
- Apply the owner's decision to the inventory PR gate only. No historical review claim, editorial acceptance criterion, account identity or custody rule is removed.
