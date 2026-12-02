## Why

#530 reproduces HTTP 409 when general-track topics contain fewer questions than the default session size. The learner cannot distinguish a partial bank from an empty one.

## What changes

Return the recommended session size from the existing availability endpoint using server policy, display available and requested counts, send an explicit valid count, refresh after a stale-count conflict, keep certification and mock semantics intact. Inventory editorial coverage without publishing the DRAFT pack.
