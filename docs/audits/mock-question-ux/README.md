# Mock question UX validation

Route: /mock-exams/:sessionId, review backend and synthetic account. The desktop screenshots compare question 3 with the same two choices selected, before (0f42a8d) and after (a6024d4), at 1440 x 1000. The mobile after screenshot is 390 x 844. The previous mobile audit is linked in #531.

Keyboard checks covered opening and dismissing the mobile map, focus return, radio arrows, checkbox Space, Tab and Shift+Tab, and saving with Enter. Saving advanced and focused the next question. Long code wrapped on mobile. No document-level horizontal overflow was observed in either viewport.

A component regression simulated HTTP 503 followed by success. The selection stayed checked, no false receipt appeared, and retry reused the idempotency key and advanced. This does not reproduce a live service outage. Spoken screen-reader announcements remain unverified.
