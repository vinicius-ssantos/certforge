# Mock question UX validation

Route: /mock-exams/:sessionId, review backend and synthetic account. The desktop screenshots compare question 3 with the same two choices selected, before (0f42a8d) and after (a6024d4), at 1440 x 1000. The mobile after screenshot is 390 x 844. The previous mobile audit is linked in #531.

Keyboard checks covered opening and dismissing the mobile map, focus return, radio arrows, checkbox Space, Tab and Shift+Tab, and saving with Enter. Saving advanced and focused the next question. Long code wrapped on mobile. No document-level horizontal overflow was observed in either viewport.

A component regression simulated HTTP 503 followed by success. The selection stayed checked, no false receipt appeared, and retry reused the idempotency key and advanced. This does not reproduce a live service outage. Spoken screen-reader announcements remain unverified.

## Acceptance consolidation (2026-12-02)

PR #532 merged as `9d06f90e42ae19fa39299da294229a0a7715f430`. The exact head `e32d1674691bb318424a98beff55ce5ff51f69a3` passed eight checks. [R7](https://github.com/vinicius-ssantos/certforge/blob/c340771/docs/audits/2026-11-29-user-audit-continuation/AUDIT_R7.md) reconfirmed the question controls at 390 x 844 and 1440 x 1000, Escape/focus restoration, answer save and advance. The comparable desktop captures and mobile after capture in this directory support the original scoped verification task. [R8](https://github.com/vinicius-ssantos/certforge/blob/c340771/docs/audits/2026-11-29-user-audit-continuation/AUDIT_R8.md) covers mixed results, not a broader accessibility certification. Real service outage and spoken screen-reader announcements remain unverified; #428 and #531 stay open. No new runtime test or deployment was performed for this documentation consolidation.
