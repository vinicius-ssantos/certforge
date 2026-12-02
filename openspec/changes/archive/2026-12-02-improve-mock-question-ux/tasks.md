## 1. Implementation

- [x] Add compact controls and mobile map focus restoration.
- [x] Distinguish draft, pending, saved and failed responses.

## 2. Verification

- [x] Exercise keyboard, code reading and multiple selection in local review and record comparable captures. Evidence: docs/audits/mock-question-ux/README.md and PR #532; R7 confirms keyboard and desktop/mobile regression at e32d167.

Verification scope: the HTTP 503 is simulated at component level; spoken screen-reader output is unverified and remains tracked by #428/#531. This closes only the scoped mock question change, not the full learner audit.
