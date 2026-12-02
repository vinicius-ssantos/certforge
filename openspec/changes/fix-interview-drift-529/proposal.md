## Why

Issue #529 identifies two published revisions whose source explanations were corrected in #540. Further review found that the HashSet answer incorrectly requires a different bucket and that the lost-update scenario leaves transaction timing implicit.

## What changes

- Specify the hash values and describe the stored-hash comparison without requiring different buckets.
- State transaction boundaries and read/write ordering in the lost-update scenario, and clarify locking language.
- Keep keys D and A and both withdrawn source approvals. Publication and runtime data are out of scope.
