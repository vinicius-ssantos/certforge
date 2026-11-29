# Changelog

All notable changes to CertForge will be documented here.

The project follows Semantic Versioning. Changes land under `Unreleased` and move to a version when it is tagged.

## [Unreleased]

### Added

- Hands-on labs are now reachable from the web app (`/labs`): a catalog of the three shipped labs, a real interactive terminal (whichever orchestration engine runs the session), and a recorded pass/fail verdict with per-check results. The backend (`LabsController`, isolated execution via Vercel Sandbox or a temporary container engine) shipped earlier under #175/ADR 0027-0030 with no frontend; this closes that gap with one new read-only endpoint (`GET /api/labs`) and no change to how a session is isolated, graded or billed. Human acceptance (a live check of the Vercel-backed lab's terminal, and an assistive-technology walkthrough of the interactive terminal) remains outstanding (OpenSpec `expose-hands-on-labs-in-web`).

### Fixed

- Recorded explicit owner acceptance of UX-01–UX-22, synchronized the three capability specifications and archived OpenSpec `remediate-ux-audit` after PR #424 was integrated.

- Addressed the 22 UX/UI audit findings: recoverable interview dependencies, private guided comparison, explicit selections and submission, contextual practice, responsive decision rows, local editorial preview and clearer access/navigation copy (OpenSpec `remediate-ux-audit`).

- Review practice now respects the configured session size when the queue is expanded, submits the first matching batch in priority order, and labels the action with the submitted count (#421).

### Candidate v0.4.0 — Code Analysis (not tagged)

- Terminal mock-review questions now show fixed Java source and recorded output beside authored option explanations; active mock solution data remains withheld (PR #416).
- Improved responsive learning navigation, review continuation, accessible code and keyboard focus behavior (PR #412).
- Audited the existing 150 fixed Java SE 21 examples and recorded six expressly human-approved pilot questions and unchanged file hashes (#417).
- Archived OpenSpec changes and synchronized permanent behavior contracts (PRs #408, #414, #419).
- [Release notes](docs/release/v0.4.0-release-notes.md) and historical [readiness review](docs/release/v0.4.0-readiness.md); [v0.4.0 was published on GitHub](https://github.com/vinicius-ssantos/certforge/releases/tag/v0.4.0) on 2026-11-19. Production deployment status is not established by that release.

## [0.3.0] - 2026-11-14

Mock Exams and Portuguese. See the [release notes](docs/release/v0.3.0-release-notes.md) for what it does and what it does not.

### Changed

- **The AI-reviewer fast lane's approval is now final, not provisional
  ([ADR 0025](docs/adr/0025-ai-reviewer-approval-is-final.md)).** ADR 0022 built the fast lane as a
  disclosed, time-boxed exception: an `AI_APPROVED` publication stayed eligible for new study only
  until a `CONTENT_REVIEW` account confirmed it within a 14-day window, or it lapsed back out on its
  own. That confirmation step turned out to be the same bottleneck moved rather than removed — a
  human still had to read every AI-approved question a second time, on a clock — and it was, in
  substance, the gap [epic #199](https://github.com/vinicius-ssantos/certforge/issues/199) (`v0.3.0`
  Mock Exams) described as work "no agent can close." The product owner was asked directly, with the
  tradeoff stated plainly — this reverses ADR 0022's own rejected alternative of permanent AI
  approval with no human confirmation ever required — and said to remove the human gate for good.

  `confirmAiReview`, the `/api/admin/question-revisions/{revisionId}/confirm-ai-review` endpoint,
  the `AI_REVIEW_CONFIRMED` decision code, the derived lapse/pending/confirm-by reads,
  `aiReviewConfirmBy`, and the `certforge.editorial.ai-review-confirmation-window` setting are all
  removed, not left dormant. An `AI_APPROVED` revision is eligible for new study immediately and
  permanently, exactly like an ordinarily-approved one; disclosure to the learner that it was
  reviewed by AI and not by a person continues, and no longer carries a deadline.

- **The AI-reviewer fast lane now reaches every content pack, not only Java SE 21
  ([ADR 0026](docs/adr/0026-ai-reviewer-fast-lane-for-every-pack.md)).** ADR 0022, ADR 0024 and
  ADR 0025 each said explicitly that the fast lane stayed scoped to the one pack that already had
  a prior AI audit behind it. The product owner asked for it to cover every pack and track kind
  instead, aware that new tracks (Interview Prep, Infrastructure/DevOps/Cloud Native) carry no
  equivalent prior audit, so an `AI_APPROVED` revision there has had no independent check at all
  before this ADR. Nothing about the mechanism itself changes: the same `CONTENT_AI_REVIEW`
  permission, the same authorship-separation rule, the same disclosure, the same finality — only
  which packs it reaches is wider.

### Security

- **A mock exam could be answered by practising its own questions.** Practice and the mock draw
  from the same pool of published questions, and practice is designed to hand over the answer —
  the key, the explanations, the references and the verification output — the moment an answer is
  submitted. Nothing in the practice flow knew a mock existed. Because an open mock's payload
  names its own revision ids, and `POST /api/study/sessions` accepts `revisionIds`, a learner
  could point practice at the exam they were sitting and read every answer while the clock ran —
  deterministically, five questions per topic per session, with the practice slot being per topic
  so all ten topics could run at once. ADR 0015 closed the case of the attempt API being reused
  *for* the mock; it never addressed that API staying open *beside* it.
  
  The revisions of an open mock now leave the practice pool for as long as it is open. Asking for
  one by name gets the refusal any unpublished revision gets, so there is no new wording and no
  new failure for a learner to learn; a topic whose only publishable questions are all under
  examination reports the shortage it already reports.
  
  A session started *before* the mock keeps its own snapshot, and that cannot be taken back, so
  the pool alone is not enough. Submitting an answer for a question the learner is being examined
  on is refused as well, and that is where the refusal belongs: accepting the attempt is what
  hands over the key, the explanations and the verification output. It says which mock is in the
  way rather than blaming the question, because nothing is wrong with the question — the learner
  is being examined on it, and that is also the only honest reason practice said no.
### Fixed

- **An interview session could not be started through the generated client, because a different
  endpoint's request body silently won the name.** Two controllers each declared a nested
  `record StartRequest`, the study session's and the interview session's. A schema name in
  OpenAPI is the simple class name, so one replaced the other: `POST /api/study/interviews` was
  published with the study session's body (`topicId`, `revisionIds`), which has no `trackSlug` —
  and the generated TypeScript client refused to compile the moment a screen tried to call it.
  Nothing failed before that. The contract was regenerated and committed in that state across two
  merged PRs, because nothing read the generated schema and asked whether the right endpoint was
  behind it. Renamed to `InterviewStartRequest`, and a new test, `ContractSchemaNamesTest`, fails
  the build when any two controller records share a simple name — checked in the source, since the
  generated file holds only the winner and says nothing about the loser.

- **`just check` did not check the one thing CI checks that it did not.** CI compares the generated
  `web/src/api/schema.d.ts` with `openapi.json` (`npm run api:check`); the fast gate never did. So a
  stale generated file passed every local check and failed the web job — three times in one day,
  each time after a `just contract` whose own failure I had redirected away. `just check` now runs
  it, and the recipe says why: the point of a fast gate is that passing it means something.

- **A Kubernetes or AWS certification could not be registered, two years of decisions
  notwithstanding.** [ADR 0017](docs/adr/0017-infrastructure-certification-tracks.md) decided it in
  so many words — "permit a certification exam without `java_release`; it remains populated for Java
  SE 21 and null for non-Java exams. Do not use a synthetic Java release for Kubernetes or AWS" —
  and V17 made the column nullable to match. The application never followed: the admin request took
  a primitive `int`, so `POST /exam-versions` refused a CKAD exam outright, and `TopicContext`
  threw `IllegalArgumentException` for a certification without a release, so a row inserted by hand
  turned into a 500 the first time a question on its topic was published. The learner-facing
  `ExamVersionView` held a primitive too, so serving such a track would have failed before it
  rendered. Nothing tested any of it, which is how a recorded decision stayed unimplemented while
  the migration that enabled it was merged.

  The release is now optional end to end: the request may omit it, the view serves null and declares
  it nullable in the contract, and `TopicContext` enforces only the half of the invariant that holds
  — nothing but a certification carries a release. A question published to such an exam must carry
  no release either, which is the existing `java_release_mismatch` rule read the other way.

  The two learner screens that print the release leave it out when there is none, rather than
  reading "Java null". No existing track changes: the Java exam still carries 21, and the only
  screens affected are those of a certification nobody could create until now.

- **A fresh `npm install` blamed the wrong package.** `web/package.json` declared `engines.node:
  ">=24"` while the dependency tree requires `^22.22.2 || ^24.15.0 || >=26.0.0` — jsdom and three of
  its dependencies say so, and have since jsdom 30.1.1 arrived in #44. With `engine-strict=true` in
  `web/.npmrc`, installing on node 24.0 to 24.14 therefore failed with `notsup` naming
  `@asamuzakjp/css-color`, which is nobody's idea of where to look, and `just web` runs
  `npm install`. Nothing outside that field documents the requirement at all.

  The field now says `>=24.15`, so npm names the project's own requirement and the version actually
  installed. It changes nothing for an existing install or for CI, which runs the latest 24.x; it
  changes what a contributor is told when they cannot install.

- **The content README understated the owner's own review work by thirteen reviews, for thirteen
  days.** It said thirty-three of 150 questions carried a recorded human review and 117 were
  unreviewed; `review.json` has held 46 and 104 since #160 landed on 2026-10-08, every one of them
  APPROVED and none stale. It also attributed 13 of those reviews to 2026-10-07 and #139 when 26
  were recorded that day, thirteen in Topic 01 and thirteen in Topic 02. And it said 69 questions
  carried runnable programmes against 81 conceptual ones, long after all 150 carried one — the epic
  for this release already said "150 of 150", so the repository contradicted itself.

  The figures are corrected, and `content/readme-figures.test.mjs` now reads them back out of the
  file and compares them with the record, so prose stating a fact about `review.json` is checked
  like anything else that states one. A reworded sentence fails that check and says which pattern to
  move, rather than quietly stopping being verified.

  The authoring guide carried the same figures in both languages, in a paragraph that ended by
  claiming the packet "derives the complete current list rather than repeating it here, so it cannot
  go stale" — while being the stale thing, naming three questions as conceptual that had all been
  converted. There the fix is to stop restating counts and keep the pointer.

- **`just e2e` and `just e2e-release` could not run.** The browser suite signs in as an
  administrator to write the questions it then practises on, and it takes that account from
  `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD`, falling back to an account of its own invention. The
  stack those recipes start bootstraps the administrator declared at the top of the justfile
  instead, so both failed at the first login, before a single test ran. CI never noticed, because
  the workflow sets `BOOTSTRAP_ADMIN_*` to the suite's own defaults and calls npm directly — so the
  recipe whose whole purpose is "run what CI runs" was the one thing that could not. The recipes now
  tell the suite which administrator the stack has, whichever one you chose.

  This is why #235's first CI run was red: `just check` does not include the browser tests, and the
  command that would have caught it locally did not work.

- The review worklist no longer opens on a track no learner can be given. Ordering topics by how
  few published questions each has read a missing coverage row as **zero published**, and the rows
  that are missing are the ones outside the learner-facing catalog — the DevOps track is seeded
  `DRAFT`, so its ten topics never appear there. Its seventy questions therefore sorted ahead of
  everything, and the feature that exists to put the twenty-four reviews gating `v0.3.0` first
  buried them behind a track that cannot be published at all: worse than the alphabetical order it
  replaced. Absent is now absent rather than zero, and those topics follow the ones whose counts are
  known. A second defect went with it: the address was written from the unordered list as soon as
  the worklist arrived, so the question the reviewer landed on was the one the *unprioritized* order
  had picked, even after the coverage reordered everything. The walk now waits for the coverage
  before choosing where it starts, and a coverage that fails still leaves the queue's own order.
  The same mistake was standing in quieter type beside the counter, where such a topic read "0
  published": not a count of nought but no count at all, and the line now says so.
- The review panel stops complaining about the last thing you pressed. Reaching for "Request
  changes", being told to say what needs to change, and then approving instead left that complaint
  on screen under "Approved." — with a summary link to `#review-comment`, a field the approval had
  just removed from the page. A reviewer never saw it, because approving takes their panel away
  with the status; an account that may also publish keeps the panel, and keeps the stale red text
  too. Every decision now clears what the previous attempt complained about, as it is sent.
- The pack publisher no longer says a reviewer's sign-off has lapsed when it has not. Pointed at the
  DevOps pack it printed "edited after vinicius-ssantos reviewed it" for all seventy questions, none of
  which had been touched: that pack records each verdict against the question file's git blob, checked
  by `content/review-integrity.mjs`, while the publisher compares the digest the Java pack's
  `review.json` stores. Two schemes, one reader. A false "edited since review" is worse than a crash,
  because the warning it imitates is the one protecting the pack this reader does cover, and an
  operator who learns to scroll past it loses that too. It now refuses a manifest pack up front, says
  which checker does cover it, and quotes the record's own statement that it is "not an API editorial
  approval ... and not a publication instruction".
- Signing out says when it failed. The click dropped the rejection, so a failed
  `POST /api/auth/logout` left the session in place and the screen unchanged — on a shared machine,
  someone could walk away from an account they believed they had closed. It now says the sign-out
  did not work and that they are still signed in, and suggests closing the browser if it keeps
  failing. Clearing the session locally instead would be worse: the cookie survives, so the
  sign-in page would appear and the next reload would sign them straight back in. The button is
  also busy while the request is in flight, because two clicks sent two requests.

- A draft track no longer reads "Esta trilha está rascunho" in Portuguese. The sentence was built
  by dropping the status label into it, which composes in English and not in Portuguese, where
  "está inativa" works and "está rascunho" needs "em rascunho" — a grammar a label cannot carry.
  Each status has its own sentence now, in both languages.
- The history page says a failed "Load more" once instead of twice. A next page that fails puts the
  whole query in error while keeping the data it already has, so both the load failure and the
  next-page failure rendered — two alerts for one event, and the first offered a retry that
  refetched every page rather than the one that failed. The rows already read stay, the button that
  asks again stays, and there is one message.
- Sending a new question for review no longer risks creating it twice. It is two requests — create,
  then submit — and when the second failed the first had already happened, while the editor still
  believed it had nothing to update, because the revision it is editing arrives as a prop and the
  new-question page never gets one. Pressing the button again posted a second draft, with nothing
  on screen to suggest it had. The editor now remembers what it created and updates that instead.

- The question editor says when the topic catalogue could not be loaded. A failed
  `GET /api/editorial/catalog/topics` left the Topic select holding only its placeholder, which is
  indistinguishable from a catalogue with no topics in it — and the author who could not choose one
  was then told by the save that the topic was missing. The failure is shown where the choice is,
  with a retry.
- The question editor's "Saved at" time follows the chosen language. It was the one date in the
  app that did not: it went through `toLocaleTimeString` with no locale, which means the
  browser's, so an editor working in Portuguese on an English browser read "Salvo às 02:41 PM" —
  a twelve-hour clock inside a Portuguese sentence. It was also formatted once at save time and
  kept as text, so switching language afterwards left the old format standing. The instant is
  stored now and rendered with the chosen locale, which is what ADR 0012 asks of dates.
- Two screens no longer hide a failed request. On the progress page a failed
  `GET /api/review/misconceptions` looked exactly like having no misconceptions: the section
  renders nothing when there is nothing to show, and it rendered nothing when it could not find
  out either, so a learner with real confidently-wrong answers read a clean page as nothing to
  worry about and the link to practise those questions was simply absent. At the end of a session,
  "Practise this topic again" knew how to follow one conflict — someone else opened a session for
  the topic, so join that one — and dropped every other failure, re-enabling the button and saying
  nothing, including for a topic that has since lost its published questions. Both now say what
  happened and keep the way out of the screen.
- Paging the editorial queue could skip a question and serve another twice. The page query ordered
  by `created_at` alone, and a pack import inserts its revisions in one go, so rows sharing a
  timestamp had no defined order and Postgres was free to arrange them differently for the offset
  of one page than for the next. On screen that is a row appearing twice; for a consumer walking
  the pages it is worse, because a question it never saw looks like one that does not exist, and
  an importer re-creates it — which is how a script that is supposed to be idempotent stops being
  idempotent. The order now carries a unique tie-break (#192).
- The editorial queue no longer sends the whole question bank to the browser. `GET /api/admin/questions` returned every question as a flat array and the browser filtered the status tabs locally, so opening the editorial desk downloaded all 150 questions to show 25 rows and scrolling the list meant scrolling eight thousand pixels with no way to search. It now returns a page — `items`, `page`, `size`, `total` and a `counts` object — and takes `status`, `q`, `page` and `size`. The narrowing and the counting both happen in SQL, which is what lets a tab reading "3" mean three questions exist in that state rather than three came back on this page; the counts follow the search and ignore the status filter, for the same reason. A prompt search is case-insensitive, lives in the URL so it can be linked to and survives a reload, and treats a `%` or `_` an editor typed as a character rather than as an `ilike` wildcard. An empty result after a search says which term matched nothing instead of claiming the bank is empty. **The response shape changed**, so every consumer now walks pages rather than reading the first and assuming it is everything: the content importer, the pack publisher, the demo seed and the end-to-end fixtures — a script that stops at page one believes the rest of the bank is missing, which is how a re-run stops being idempotent. Paging it keeps the page already on screen there, dimmed, until the next one arrives: each page and each search is its own query, so without that the table and the tab counts unmounted on every pager click and the screen flashed to "Loading questions" with nothing under it, which is a list being thrown away rather than paged. The range above the buttons describes the rows actually standing there and not the ones in flight — the address moves to the requested page the moment the button is pressed, and reading the range from it printed "126–150 of 160" over the twenty-five rows of the previous page for as long as the fetch took. A page past the end of the queue now says that is what it is and offers the way back to the first page, keeping the filter and the search: it reported an empty bank and invited the editor to write its first question over a hundred and sixty that already exist — the same lie the search empty state avoids, reached instead through a link kept after the queue changed. And a search or a filter whose predecessor matched nothing now waits for its own answer rather than borrowing that verdict: with no rows to keep on screen there is nothing left to preserve but the conclusion, and "no prompt contains zzz" standing under a field that already reads "switch" is a verdict on a query nobody asked about (#192).

- A certification track no longer offers a mock-exam action that the current published content cannot satisfy. The server now exposes mock readiness from the same per-topic eligibility rule used by the planner; the learner sees how many reviewed questions are still missing and in how many topics instead of discovering the shortage through a failed start. An already-active mock remains resumable even if the currently published bank later falls below the blueprint requirement (#138).

- **A learner could answer the Java pack by position.** The questions of a session are shuffled; the
  options were not, and they are read in the order they were authored in. No four-option question in
  the Java SE 21 pack has a correct D — all 147 of them — so eliminating D was free in every mock
  exam built from it, and the score and the blueprint-based weakness report that is this release's
  headline claim measured the pack rather than the learner. Rebalancing the keys was not available:
  a reviewed question's verdict is recorded against its text, so editing one to improve its optics
  discards a person's review.

  A learner's options are now presented in an order derived from their session id and the revision
  id. Derived rather than drawn, so every payload about the same question in the same session agrees
  — the question as it is answered, the answer as it is read afterwards, the attempt in the history
  — across a refetch, a restart and a later visit, with nothing stored and no migration. Each option
  keeps the key its author gave it, which is what an answer submits and what grading compares, so
  nothing about correctness depends on the order.

  The badge now counts the options on the screen instead of repeating the authored key, which would
  have put the authored order straight back on it and read "D, A, C, B" while doing so. After an
  answer, when the learner's own option is moved to the top, its letter stays the one it had when
  the question was answered: numbering the rows would rename the option they read. The editorial
  desk is deliberately unchanged, because a reviewer works with the letters the pack and the review
  record use.

  This removes an accidental tell from the examination. It does not hide the answer key: the packs
  are published in a public repository, and anyone reading them sees what every question answers.

### Added

- **The AI-reviewer fast lane now reaches manifest packs** (AWS, Terraform, CNCF, Infrastructure/DevOps/Cloud Native — every pack under `content/pack-manifest.mjs`'s schema), closing a gap between what [ADR 0026](docs/adr/0026-ai-reviewer-fast-lane-for-every-pack.md) said ("every content pack and every trackKind") and what the tooling actually let happen. `content/manifest-pack.mjs`'s `reviewDigestV2` had existed, tested, since the manifest-pack reader itself, but nothing recorded a verdict against it or published from it: `content/record-review.mjs` and `deploy/publish-pack.mjs` both refuse a manifest pack outright, because they read and write the legacy Java digest scheme, and a manifest pack's one other recorded acceptance (`content/review-integrity.mjs`'s git-blob-sha human sign-off, `infrastructure-devops-foundations` alone today) is explicitly not an editorial decision by its own review.json's own words. `content/record-ai-review.mjs` records the disclosed `"ai-reviewer"` identity against the V2 digest, and `deploy/publish-manifest-pack.mjs` (`just publish-manifest-pack-ai`) carries it through the same single `ai-approve` call `content/java-se-21` already uses — never a human entry, and never the git-blob-sha scheme's existing records, which stay exactly as provisional as they already were. Piloted on the CNCF KCNA pack: all 13 questions technically reviewed and recorded `APPROVED`, verified live against a disposable release stack through create and submit, where `ai-approve` correctly held on `topic_not_active` — activating a track version is still the separate, deliberate act it always was, and publishing further into any pack still needs that first.

- **The AI-reviewer fast lane now reaches Verified-tier content too, and records its own checklist
  ([ADR 0024](docs/adr/0024-ai-reviewer-verified-tier.md)).** ADR 0022 restricted the fast lane to
  Asserted-tier content on purpose: a Verified-tier revision already has a compiler's proof the answer
  is correct, and what remained was the judgement a compiler cannot supply. Checking the real
  `content/java-se-21` backlog while building ADR 0023 found every one of its 104 unreviewed questions
  is Verified-tier — the restriction, however well-reasoned, turned out to keep the AI reviewer out of
  the one thing #80 needs. The product owner was asked directly, with the tradeoff stated plainly, and
  said to lift it.

  `QuestionBankService.aiApprove` and `content/record-review.mjs --ai-reviewed` no longer refuse a
  Verified-tier revision. Everything else about the fast lane is unchanged — provisional, disclosed,
  confirmed or lapsed within the same window. What's new: `aiApprove` gains the same `checklist` field
  `approve` already has, because the AI reviewer is now the one vouching for distractor plausibility
  and explanation completeness, not a compiler. `record-review.mjs --ai-reviewed --checklist
  ITEM,ITEM` records that checklist per question (the pack's human reviewer still carries one
  pack-wide), and `publish-pack.mjs` carries it through to the live `ai-approve` call.

- **The AI-reviewer fast lane reaches the content-pack publishing scripts
  ([ADR 0023](docs/adr/0023-ai-reviewer-fast-lane-for-content-packs.md)).** `deploy/publish-pack.mjs`,
  `content/record-review.mjs` and `content/pack.mjs` are the scripts behind #80's backlog of
  unreviewed Java SE 21 questions, and on inspection they are not a second storage system: they drive
  the same live editorial API ADR 0022 built against, by script instead of by browser.
  `review.json` gets one new, optional, per-question field, `reviewer`, written only by
  `record-review.mjs --ai-reviewed` and read as `"ai-reviewer"` rather than the pack's named human
  reviewer — disclosed, never disguised, the same way ADR 0022 itself never writes `AI_APPROVED` as
  `APPROVED`. `publish-pack.mjs` now drives two paths through one pack: a question reviewed by the AI
  reviewer goes through `submit` → `ai-approve` on a new `AI_REVIEWER`-role account
  (`--ai-reviewer-email`/`--ai-reviewer-password`), a question reviewed by the pack's human still goes
  through `submit` → `approve` → `publish` exactly as before. A new script,
  `deploy/grant-ai-reviewer.mjs` (mirroring `deploy/grant-reviewer.mjs`), creates or finds an account
  and grants it `AI_REVIEWER`, refusing an account that already holds `REVIEWER` or `ADMINISTRATOR` —
  the same restriction [Role.java](src/main/java/dev/certforge/identity/Role.java)'s own Javadoc
  already states for that role.

  Scope is identical to ADR 0022's own restriction: Asserted-tier only. `record-review.mjs` refuses
  `--ai-reviewed` on a question that carries verification evidence, the same refusal the live
  `ai-approve` endpoint gives a Verified-tier revision. Checking the real pack while building this
  found that every one of its 104 currently-unreviewed questions is Verified-tier — the backlog this
  ADR was asked to relieve turned out to need exactly the human judgement (plausibility, completeness,
  accessibility) that tier has always required, unchanged by either ADR.

- **An AI reviewer can approve and publish Asserted-tier content in one step, provisionally, until a
  person confirms it ([ADR 0022](docs/adr/0022-ai-reviewer-provisional-publication.md)).** The
  editorial review backlog is gated one-for-one on a human's time for content with no mechanical
  verification evidence behind it (the Asserted tier, [ADR 0011](docs/adr/0011-grade-content-evidence.md)).
  This narrows [ADR 0005](docs/adr/0005-ai-not-source-of-truth.md)'s "AI cannot approve content" with
  one disclosed, time-boxed exception: a dedicated account holding the new `CONTENT_AI_REVIEW`
  permission (role `AI_REVIEWER`) may call `POST /api/admin/question-revisions/{id}/ai-approve`,
  which approves and publishes a Technical-Review Asserted revision in one request — refused outright
  if the revision carries verification evidence, which still needs exactly the ordinary human
  approval.

  The decision is recorded as `AI_APPROVED`, never as `APPROVED`, the same way a self-review is
  recorded as what it is rather than disguised as independent review
  ([ADR 0018](docs/adr/0018-maintainer-may-review-their-own-work.md)). It is provisional for a
  configured window (`certforge.editorial.ai-review-confirmation-window`, default 14 days): any
  account holding `CONTENT_REVIEW` — never the revision's own author — can confirm it via
  `POST /api/admin/question-revisions/{id}/confirm-ai-review`, recorded as `AI_REVIEW_CONFIRMED`,
  which makes it permanent. Unconfirmed and past the window, the revision stops appearing in either
  read that offers a learner something new to study, derived fresh against the clock on every call
  rather than by a stored flag or a scheduled job (in the spirit of
  [ADR 0013](docs/adr/0013-derived-review-queue.md)) — a learner already mid-session keeps seeing a
  revision they were already shown, since that read never asks this question.

  Disclosed to the learner, not only the editorial desk: a `PublishedQuestion` now carries
  `aiReviewed`, true exactly while a publication is AI-approved and unconfirmed, shown beside the
  question itself in study, mock-exam and interview sessions alike, since all three already compose
  this one learner-safe view. The editorial desk shows the same thing as a reviewer's note, plus the
  confirmation deadline, and offers the "Approve and publish as the AI reviewer" and "Confirm this
  AI-reviewed publication" actions to the accounts that may use them.

- **Interview preparation has a learner-facing experience: browse the taxonomy, run a session that
  mixes a graded item with one nothing grades, read a job description as a weighted blueprint, and
  see what practice has shown (#24).** Four screens, all reachable from a new "Interviews" link:

  - starting a session, by choosing topics directly or by handing it a blueprint;
  - the session itself, where an objective item and a guided item are told apart by a labelled
    kind rather than by colour alone, and a guided item's own answer stays in a text area that is
    never sent — the request carries only that the item was answered, how sure, and how long;
  - a blueprint's weights, each with the words that earned it and a visible statement that it says
    nothing about the learner, per [ADR 0021](docs/adr/0021-job-description-blueprints-explain-every-weight.md);
  - the evidence screen, where a signal from the server is read as a kind and a count rather than
    English prose, so the sentence shown is in the reader's own language rather than the server's.

  Building the guided screen found a defect in #23's own contract: the learner's marks of which
  expected concepts their answer covered travelled on the *answer* request, which asked them to
  assess themselves against concepts they had not been shown yet — the reveal only happens after
  the answer is committed. Marking is now its own step,
  `POST /api/study/interviews/{sessionId}/items/{position}/concepts`, callable only after an answer
  exists and only once; the database trigger that makes a mark immutable did not need to change,
  because marking twice was always a conflict, just one nothing before now could reach.

  Also found: the interview session's own start request and the study session's shared one Java
  record name, `StartRequest`. OpenAPI publishes a schema under the simple class name, so the two
  collapsed into one and the interview endpoint was published with the wrong body — covered
  separately below, and now guarded by a test.

- **A learner can browse and study a general-knowledge track beside a certification one, on the
  same page, with one shared history (#176's first slice).** `GET /api/catalog/general-tracks`
  and `/{slug}` give a `GENERAL`-kind track the same learner-facing read a certification track and
  an interview taxonomy already have — `GeneralTrackView` is the structural twin of
  `InterviewTrackView`: a taxonomy version and its topics, no exam. The tracks page lists both
  kinds as one set of cards, and a general track's own page starts a session on its topics
  through the same `POST /api/study/sessions` a certification track already uses.

  No new *session or attempt* machinery was needed: `StudyService.doStart` already resolves a
  topic through `findActiveTopicContext`, with no idea which `TrackKind` it belongs to. Progress
  was the one place that did know, and the e2e spec below is what caught it.

  "Switch between a certification and a general track without losing history" is proved end to
  end in a new e2e spec that activates the real seeded `infrastructure-devops-foundations`
  taxonomy (still `DRAFT` until its own content is reviewed) and walks browse → session → answer
  → history on a fixture question.

  Found three defects along the way, two in this slice and one in #24's still-open PR.

  `ProgressService.topics()` built every entry's `trackSlug` by looping `catalog.activeTracks()` —
  certification only. A general track's topic fell through to the "topic no longer in an active
  track" branch, carrying no slug and no name, so a learner's own general-track card never showed
  an attempt at all; the e2e spec's own assertion on that card is what surfaced it, not a unit
  test, because every existing progress test only ever used certification topics. Fixed by adding
  the same loop over `catalog.activeGeneralTracks()` — and deliberately *not* over interview
  tracks, which ADR 0020 already decided must never move certification readiness.

  Second: a general track's version label — real seed data already reads "Taxonomy 2026.1" on its
  own — was about to be shown as "Taxonomy Taxonomy 2026.1", doubled by a template that assumed
  the label never said so itself. Caught before merging by a test that asserts the composed string
  rather than just that *a* string renders. Checking whether the same template existed anywhere
  else found it had already been written once more, in #24's open interview screens, against the
  identical seeded wording ("Taxonomy 1"); fixed there too, in that PR, before it could ship.

- **A reviewer can now see where a question's claimed exam objective was actually read, and
  whether that reading is current (#177).** `GET /api/editorial/catalog/topics/{topicId}/objective-sources`
  returns the provider's page, the date it was verified, and the title and page location of each
  objective — reachable with `CONTENT_REVIEW` alone, no `CATALOG_MANAGE` required, which is new:
  the same data existed on the admin catalog screen, but a plain reviewer has no reason to hold
  that permission and had no other way to see it. Shown on the question-review screen beside the
  revision's own references, because the two are different claims: a reference is evidence the
  *answer* is correct, this is the separate, frequently-missing evidence that the *objective* a
  question claims is a real line on the exam's own page.

  Keyed by the question's topic rather than by an exam version id, which is the detail that made
  this useful rather than theoretical: a revision carries no exam version id until the moment it
  publishes — `markPublished` is the only writer of that column — so an endpoint keyed the other
  way would have shown nothing to the one audience this exists for, a reviewer deciding a
  revision still in `TECHNICAL_REVIEW`. Resolved through the same "version a question written now
  would publish against" lookup topic authoring already uses, so a draft taxonomy or an
  unmapped topic reads as a plain, named absence (`NOT_A_CERTIFICATION`) rather than an error.

  Mutation-checked: the permission guard and the non-certification guard were each switched off
  in turn, and the test suite caught both.

- **A job description becomes weighted preparation, and every weight has words behind it.**
  `POST /api/study/interviews/blueprints` takes an advert as pasted, plus any requirements the
  learner typed, and returns the canonical topics it actually talks about — each with a weight from
  1 to 5 on the same scale the taxonomy uses, and the exact terms that earned it, and whether each
  term was read from the description or from a requirement. "Why is Messaging weighted three?" is
  answered with three words.

  The weighting is a count against a reviewed dictionary of terms per topic, not a model's opinion.
  #22 defers opaque AI-only weighting and [ADR 0021](docs/adr/0021-job-description-blueprints-explain-every-weight.md)
  says why that line is worth keeping: a weight is advice about where someone spends a week of their
  life, and if the only answer to *why* is that a model said so, the learner cannot disagree with
  it, because there is nothing to disagree with. A model may propose terms for the dictionary, which
  a human reviews, exactly as ADR 0005 has content authoring work.

  Four refusals, each a rule with a test that fails when the rule is removed. A blueprint never
  writes to the canonical taxonomy, and one built for another taxonomy is refused rather than
  reinterpreted. A requirement the dictionary does not recognise comes back **named**, so the
  learner can weigh an in-house framework themselves instead of the product pretending to know what
  it means. A weight the learner overrules is recorded as theirs and never attributed to the
  advert. And a blueprint says nothing about the learner — no fit, no readiness for the role, no
  probability of an offer, no inferred experience; it weighs topics, it does not assess people.

  A session started from a blueprint draws in weight order, so the topics the advert leaned on are
  the ones it asks about. That is proved by drawing five sessions in a row, because a single draw of
  two questions from a pool of four comes out right one time in six by chance alone — which is how
  the first version of that test passed while the rule was switched off.

- **Interview practice has its own evidence, and deliberately no readiness number.**
  `GET /api/study/interviews/evidence` reports, per topic practised, how many objective items were
  answered and right — and the two cases a single accuracy figure hides: the responses where the
  learner was **sure and wrong**, and those where they were **right but unsure**. Erring with
  confidence is a different problem from guessing correctly, and a percentage averages them into
  neither. Guided items are counted separately and never added to the objective ones, because one
  kind is graded and the other is not.

  Every count carries the ids of the responses behind it, so a learner can read what they answered
  rather than trust a number. Nothing is stored: the whole view is derived from the immutable
  responses when it is asked, which is why "rebuilding gives the same result" holds — there is
  nothing to rebuild. A topic never practised is absent rather than reported as zero, because no
  evidence is not evidence of weakness.

  There is no score of any kind, and a test asserts the absence by searching the payload for the
  words: no readiness, no percentage, no probability, no hiring or employability signal. #23 asked
  for that absence in so many words, and the records have no field a verdict could live in.

- **A learner can say which expected concepts their own guided answer covered.** #23 asks for
  concept coverage, and ADR 0019 forbids the only other way to get it: the product never receives a
  guided answer, so it cannot judge what one covered. It asks instead. The marks are recorded beside
  the response and frozen with it, so every statement about coverage is one the learner made, on a
  date, about a question — "you marked *durable duplicate detection* as not covered twice" — rather
  than a measurement of a person. Marking nothing means only that they did not say. A mark about a
  concept the question does not list is refused, and so is one on an objective question, which has
  options rather than concepts.

- **A question can say which exam objectives it prepares for, and the claim is checked.** `objectiveKeys` has been in the manifest schema since the content contract was written — required of every certification question — and the editorial adapter dropped it on the way in, so `stageEditorialPack` refused certification packs outright rather than lose it silently. That refusal is gone, because the thing it protected now exists.

  A claim is free text while the question is a draft, deliberately: a draft is written before its topic is mapped into an active exam version and usually before anyone has read the exam's objectives, so a foreign key would refuse ordinary authoring. It is checked at the two moments it can be. **Publishing** refuses a key the exam's verified snapshot does not list, and says plainly when nobody has read the page at all — that is where a claim becomes a claim to a learner. **Recording a new reading** of the provider's page refuses to drop an objective a published question still claims, so the two cannot drift apart afterwards.

  The catalog asks the question bank that second question through an interface the catalog declares and content implements, because content depends on the catalog and the dependency cannot run both ways; `ModularityTest` holds that line.

  None of this makes a question official. It records which objective this project's own material prepares for, which is what ADR 0017 asks of a certification profile.

- **A question's identity is its directory, and a `name` inside its file can no longer take it over.** `readManifestPack` built each question as `{ name, ...the file }`, so a `name` field in `question.json` would win — and the name is what the review record and both quality ledgers key on, so a question could have pointed every lookup at a directory that was not its own. Found while building a fixture, which is the only reason it was found at all: no pack carries that field today.


- **A verified reading of a provider's objectives page can be recorded.** V17 added the tables for
  it a release ago and left them "deliberately nullable for existing versions until source
  governance has verified the official objectives" — and nothing in the application could write one.
  So the verification those tables exist to record could not be recorded, no exam objective could
  exist, and nothing could cite one: the half of #165 that asks a question to map to an objective had
  no objective to map to.

  `PUT /api/admin/catalog/exam-versions/{id}/objectives` records a reading: the provider's own
  version name, the date, the HTTPS page it came from, a `sha256:` digest of that page, and the
  objectives found on it. The admin track view shows what is recorded, or null while nobody has
  read the page — "not verified" and "verified and found nothing" are different states, and the
  second one cannot be recorded. A later reading replaces the earlier one, because a snapshot is one
  reading of one page and an objective no longer listed is not an objective.

  Recording a reading does not make a question official. It records what the provider published, so
  this project's own material can say which objective it prepares for — never that it came from the
  exam, which is what ADR 0017 requires of a certification profile.

  One rule I wrote in the service turned out to be unreachable — a reading with no objectives is
  refused by the request before the service sees it — and a mutation check found it. It is gone
  rather than kept as a branch that looks like a rule and never runs.

- **A question whose options read the same is now refused.** One of them is marked correct, so a
  learner who reads both carefully still has to guess and knowing the subject does not help — the
  last mechanical form of ambiguity #166 asks CI to fail on. Nothing in either pack does it, over all
  220 questions, so there is no ledger and no debt: it fails outright, and it is prevention rather
  than a repair.

  The comparison forgives exactly what a renderer forgives — Unicode composition and runs of
  whitespace, which HTML collapses anyway — and nothing else, which the first draft got wrong.
  Lowercasing seemed harmless and refused four correct questions: `t01-boolean-parseboolean` offers
  `"TRUE"` and `"TrUe"` because `Boolean.parseBoolean` ignores case, and three Topic 10 questions
  turn on `PT-br` against `pt-BR`. In this content the case is often the whole question, and a
  checker that implies more than it does is worse than none. The Java pack goes through its own
  reader, so it is held to the rule explicitly rather than left half covered.

- **What each pack gives away about its own answer key is now measured.** A pack can be entirely
  correct and still be a poor examination, if the right answer can be picked without reading the
  question — and both packs here leak, in opposite ways, neither visible from inside a single
  question. `java-se-21` has no four-option question whose correct answer is D, in all 147 of them,
  so eliminating D is free; its option lengths are at chance. `infrastructure-devops-foundations`
  spreads its keys evenly across A–D and gives itself away by length instead: the longest option is
  the correct one in 54 of 70, against a chance of about one in four.

  `content/answer-tells.mjs` records what each pack already leaks in its own `answer-tells.json` and
  fails if it grows — or if a leak is closed and left on the ledger, which would let the next one in
  behind it. Keys are only compared between questions offering the same number of options, since E
  cannot answer a question that stops at D, and a tie for longest is not counted, since two options
  of the same length point at neither.

  The gate cannot fix either pack: rebalancing a key means editing a question, and a reviewed
  question's verdict is bound to the text as it stands, so tidying the statistics would discard a
  person's review to gain one. #233 covers stopping the Java pack's tell where the options are
  presented to a learner, which costs no review.

- **A pack's claim about how rigorously it was checked is now checked.** `evidenceProfile` sat in
  every manifest as free text that nothing read, so a pack could claim any level of rigour and carry
  nothing at all; three different names were in circulation — `static-v1` in the contract document
  and in one test fixture, `reference-v1` in another, `reference-backed-v1` in the only real pack —
  and not one of them was implemented anywhere. A profile now names exactly which kinds of evidence
  its questions may claim, and a pack naming a profile this project does not implement fails instead
  of passing unread.

  Every question carries an evidence descriptor, so there is no silent absence: a question nothing
  mechanical checks says `reference-backed`, which is what seventy of seventy in the infrastructure
  pack honestly are, and `node content/stage-editorial-pack.mjs` prints that count before an import
  rather than leaving an operator to assume the build looked. That is #166's "questões sem evidência
  executável são explicitamente identificadas": the state is named in the file, so it can be counted.

  A claim that a *machine* looked has to point at something a machine here reads. `shell-static-check`
  answers to a Dockerfile the build lints and not to a shell transcript, which nothing here lints;
  `manifest-schema-check` answers to a block declaring `apiVersion` and `kind`, not to any YAML; and
  `runnable-isolated-test`, which #166 names, is admitted by no profile because nothing in this
  repository runs one. A missing check leaves a question honestly labelled unchecked, which is
  survivable; a claimed check that never ran is worse than no label, because the reviewer relaxes
  over it.

  The contract document said otherwise in both languages — it was marked "not yet implemented" while
  most of it was, and it listed an evidence vocabulary (`dockerfile-static`, `kubernetes-schema`) the
  code refuses — so it now describes what exists and keeps a separate, honest list of what does not.
  Related: the content test list was written out twice, in `justfile` and in `ci.yml`, where a new
  test file added to one was a check CI never ran; both now take every `content/*.test.mjs`.

- The review worklist starts where decisions unblock something, and offers back what you skipped. It
  grouped questions by topic, which holds one subject in mind, but took the topics in whatever order
  the queue had them — alphabetical, an order about names. A mock exam needs five published questions
  in every topic, so a topic with two is three decisions from unblocking one and a topic with five is
  none, and the walk now begins with the thinnest. The counts come from a new admin endpoint,
  `GET /api/admin/question-coverage`, whose `published` is **counted by asking the method the mock
  planner asks** rather than by a second query that computes the same thing: two counters agree until
  the day one learns a rule the other does not, and one such rule already exists (guided-response
  revisions are publishable but never mocked). Losing the endpoint loses the priority and nothing
  else — the walk falls back to the order it had. At the end, questions passed over are offered as a
  second pass, minus any you went back and decided (#138).
- `just record-review <question> <verdict>` writes a reviewer's verdict into a pack's `review.json`.
  Nothing in this repository wrote that file before: six tools read it, and its forty-six entries were
  typed by hand from the generated packet, which means copying a sha256 by eye once per question. The
  twenty-four reviews that stand between this project and a startable mock exam would have been
  twenty-four more chances to mistype one — and a mistyped digest records a verdict against text
  nobody read, which is the one thing the digest exists to prevent. The verdict is an argument with no
  default; the tool refuses a verdict it does not know and a question the pack does not have, computes
  the digest from the question as it stands rather than trusting what it is told, records a renewal
  when the question has changed since its last review, and writes nothing at all when the record
  already says exactly this. It cannot produce a verdict, infer one, or assume approval (ADR 0005).
- **The maintainer may approve their own questions, and the record says that is what happened.** The
  editorial API refused a reviewer who had written the revision, which on a project with one person
  refused the only reviewer there is. Two promises had been running as one: that *a person* checked
  each question, which is ADR 0005 and holds alone, and that *a second person* did, which has never
  been true here — the Portuguese wording was reviewed by "the project's own author, not an
  independent reviewer", and the DevOps pack records in its own caveats that it is not independent
  second-reviewer validation. A new permission, `CONTENT_SELF_REVIEW`, granted by the administrator
  role alone, lets that account decide on its own work; every other author still needs someone else,
  so adding a contributor tomorrow does not quietly let them approve themselves. It replaces the
  deployment-wide `certforge.question-bank.require-reviewer-separation` switch, which turned the rule
  off for everybody — one mechanism instead of two, and the narrower one survives. **A self-review is
  accepted, never disguised:** no column was added, because a review whose reviewer is the revision's
  author already said so in the data, and now the product says it too — the desk reads such a decision
  as "self-review: the reviewer wrote it", the publish confirmation names the approver as "reviewing
  their own work", and the review worklist says before the press what the decision will be recorded
  as. The end-to-end suite stopped relaxing separation, since its fixtures publish as the bootstrap
  administrator (ADR 0018).
- **Review one by one**, a worklist for the person the project waits on. The editorial queue is built
  for finding one question among a hundred and sixty; clearing a review backlog is the other job, and
  doing it there costs a return to the queue, a click to open and a scroll to find the place, for every
  question. The new screen shows one question with everything a reviewer judges, the checklist and the
  decision beside it, and the next question arrives as soon as this one is decided. Questions are
  grouped so a topic is finished before the next begins, because reviewing is holding one subject in
  mind and the queue's own order changes subject at every row. `a` moves focus to Approve, `p` to
  Request changes, `s` skips, and a skipped question stays in the queue.
  **It offers no way to decide more than one question at once, and the keys move focus rather than
  press.** The only promise this product makes is that a person checked each question, and a screen
  that made approving cheaper than reading would be a machine for producing approvals nobody read —
  there is no endpoint that takes an approval back. What is cheaper is reaching the question (ADR 0005).
  The worklist walks every page of the queue rather than the first, because a backlog over a hundred
  reported as a hundred is the failure #192 was filed for. The address carries the question on screen,
  so a reload returns to the place in the walk; **Previous question** goes back; focus follows the
  question that arrives, rather than staying on a button that has just been replaced; and a revision
  the viewer wrote says so before the press, since the server refuses an author reviewing their own
  work and the account that imports a pack authors every question in it.
  For an account that may publish, approving holds the walk on the same question so the publish
  step can follow: advancing there carried the question off the screen half finished, and sent the
  reviewer back to the queue to find it again.
  **Publish as soon as I approve** then turns the two presses into one, off until it is turned on and
  remembered in that browser alone. While it is on the button reads "Approve and publish" and says
  underneath that publishing is final: the irreversible half is written on the control rather than
  waiting in a dialog that gets dismissed by reflex at the fortieth question. It is still two
  requests, so the provenance is identical to doing it by hand, and a publish that fails after the
  approval succeeded holds the walk on a question that is now approved and unpublished — the state it
  is actually in — instead of reporting it as published and moving on.
- Offline validation of the Dockerfiles, Compose files and Kubernetes YAML embedded in question text,
  which is the other half of what #167 and #168 ask for. A snippet in a prompt is read as the thing being
  taught, so a broken indent or an API version the cluster no longer serves teaches that instead. Every
  fence must now name its language — an unlabelled block gets neither highlighting nor checking, and
  nothing can tell broken YAML from prose with a colon in it. A block that does not declare itself whole
  is checked as the fragment it is, which is most of them: `ENTRYPOINT` beside `CMD` teaches how the two
  combine and should not have to grow a `FROM` to satisfy a tool. A block that does declare itself whole,
  by carrying `FROM` or `apiVersion` with `kind`, is held to the rules for a file. `pack.json` gained
  `platformVersions`, the floor at which the pack's own snippets are valid, and it is derived rather than
  asserted: a named build stage or `COPY --from` needs Docker 17.05, a BuildKit mount 18.09, a heredoc
  23.0, and a pack recording less than its own files need is refused. A manifest obliges the pack to
  record a Kubernetes version, and a manifest naming an API version that release removed fails outright.
  Measured on the way in, which is the number #168 is still owed: the pack holds eleven fenced blocks —
  two Dockerfiles, one Dockerfile fragment, one Compose fragment, six YAML fragments — and **no manifests
  at all**, where that issue asks for at least eight YAML scenarios (#167, #168).
- A quality gate over a whole content pack, for the part of "every option needs an explanation" that a
  schema cannot see. `manifest-pack.mjs` checks one question at a time, so it accepted a pack where 51 of
  the 70 DevOps questions put the same sentence under two or three different wrong options, and where
  seven sentences were shared by five to eight questions each — 153 of the 280 options explaining
  nothing in particular. Those are comparative faults: a sentence is only visibly a template when the
  options sit side by side, and a reference title only visibly names the site rather than the page when
  the same title appears forty times. The gate now refuses all three, over the pack rather than the
  question, and `just check` runs the content tests at all — before this they ran only in CI, which is
  how content could pass locally and fail on the pull request. Because the pack does not pass yet, each
  debt is recorded by question name in `quality-debt.json` beside it: CI refuses anything the ledger does
  not list, **and anything the ledger lists that has since been fixed**, so paying a debt means deleting
  its line. A pack with no ledger has to be clean. What the gate cannot check is whether an explanation is
  right or a distractor plausible; that stays with the named human reviewer, by ADR 0005 (#167, #168).
- The 26 previously-unreviewed Topic 01 and Topic 02 Java SE 21 questions now carry the project owner's human technical approval from 2026-10-07, bringing the current reviewed set to 46 of 150. Review provenance supports a per-question `reviewedOn` date so later review batches do not rewrite the date of the original twenty approvals (#139, #140, #80).
- Interview Prep now has a first-class `GUIDED_RESPONSE` question model: reviewed reference answers, required/optional expected concepts, common mistakes and follow-up prompts are stored with the immutable revision, accepted only on interview tracks, exposed to the editorial API, and never represented as objective `correct=true/false` evidence. The documented first evaluation contract is manual/self-review after a committed response; automated AI grading and learner interview sessions remain separate work (#19).
- **A learner can sit a timed 1Z0-830 mock exam, start to finish.** `/api/study/mock-exams` was reachable from `v0.2.0`'s blueprint and planner (#97, ADR 0015), but nothing on the certification track page could start one; this is the runner. A server-owned deadline counts down, direct navigation moves to any of the fifty questions in any order, review flags are a learner's own note to self kept in the browser rather than sent anywhere, and nothing in the page or its markup reveals which option is correct, an explanation or a reference while the run is `IN_PROGRESS` — only the terminal result endpoint hands those back. Submitting is irreversible and names the questions still unanswered before asking for confirmation; an already-active mock resumes rather than starting a second one. The result screen reports the practice score against the blueprint's full question count rather than the answered subset, elapsed time, a named per-topic breakdown and the complete answer review, including questions the learner never answered. The entry point's copy — question count, duration, passing threshold — is derived from the server-owned blueprint rather than hardcoded a second time in the browser (#108).
- Mock-exam history now lives in its own learner read model: active runs expose participation only, terminal runs expose score and per-topic evidence, weak topics are surfaced against that run's practice target, and none of this changes ordinary topic-practice progress or adaptive-review evidence (#97).
- **The interface reads in Brazilian Portuguese.** It follows the browser's preferred language, a labelled switcher in the header overrides that, and the choice is remembered in the browser — no schema change and no account setting (ADR 0012). Question text stays in English in both languages, deliberately: the exam is sat in English, and a translated question is new content that would need its own technical review. Because the two now sit on the same screen, every English island — prompts, alternatives, reasons, reference titles — carries `lang="en"`, and `<html lang>` follows the chosen language, so a screen reader does not read English words with Portuguese phonetics. Dates follow the chosen language rather than the browser's. Counts are resolved through `Intl.PluralRules` rather than a handwritten singular/plural branch, which matters here: CLDR puts Brazilian Portuguese's singular at **zero and one**, so "0 questão" is correct and "0 questões" is not, and European Portuguese disagrees. The Portuguese wording was read by a native speaker on 2026-10-04 — the project's own author, not an independent reviewer (#74).
- The last fifteen, so **all 150 questions of the pack are now proved by the build** — concurrency, I/O and localisation, the three areas where a careless program would have been platform-dependent rather than wrong. `Thread.holdsLock` showing a synchronized instance method holding the receiver's monitor and a static one holding the `Class` object, a `ReentrantLock` hold count returning to zero through a `finally` that runs on the throwing path, `Thread.ofVirtual().unstarted` handing back a virtual thread in state `NEW` that refuses a second `start()`, `seek` being an absolute offset from the beginning of the file, an `InputStream` returning `[97, 195, 169]` where a `Reader` returns `[97, 233]` for the same input, `Files.walk` visiting three entries when three are taken, a `serialVersionUID` located in the serialized bytes and altered so deserialization fails the version check with `InvalidClassException`, `Collator` and `String.compareTo` giving **opposite** answers for `"a"` against `"B"`, a-umlaut sorting before `z` in German and after it in Swedish, `PRIMARY` strength treating `abc` and `ABC` as equal while `TERTIARY` does not, `MessageFormat` turning `'{0}'` into literal braces, and `getCurrencyInstance` knowing the yen has no minor unit. Every expected output is pure ASCII and every locale is passed explicitly, so none of it depends on the machine's default locale or charset (#84).
- The eleven module questions of topic 7, taking the pack to **135 of 150** proved by the build. These had resisted mechanical backing the longest, because a claim about modules is not true of a flat set of sources: `requires static` being satisfied at compile time and then **not resolved at run time** although the module sits on the module path next to the one that names it, an ordinary JAR with no `module-info.class` becoming an automatic module whose name and version are read off the file name, `exports` and `opens` separating ordinary access from deep reflection — the private field of an opened package read, the private field of a merely exported one refused with `InaccessibleObjectException` — a qualified export answering `true` for the two modules it names and `false` for every other, `uses` and `provides` binding a provider module that nothing requires, an `open module` declaring no `opens` directives because being open covers every package, `java.base` appearing as a mandated requirement of a module that declares none, and `import java.util.*;` leaving `java.util.concurrent` unreachable. Two are proved by **not** compiling: a package-private type in an exported package (`not.def.public.cant.access`), and a named package unable to reach the unnamed one. The eleventh is proved by how the build runs it: the launcher's own `jdk.module.main` and `jdk.module.main.class` report the `--module-path`/`--module` form the question asks about (#84).
- Twenty-four more, taking the pack to **124 of 150** proved by the build, and with it every remaining question of topics 1 to 6. Among them: the `Integer` cache guaranteeing `==` only for -128 to 127, the enhanced-for variable being a copy the array never sees, `case null` matching a null selector where a pattern switch otherwise throws, `case null, default` being the one arm allowed to carry both, an enum constructor being implicitly private, a private interface method serving a default method without entering the implementing class's public API, `final`, `sealed` and `non-sealed` each satisfying a direct subclass of a sealed class, `AutoCloseable.close()` declaring `Exception` where `Closeable` narrows it to `IOException`, an override being free to drop or narrow a checked exception, `try (reader)` closing a resource the statement did not declare, `? extends Number` reading as `Number` while `? super Integer` accepts an `Integer` and reads as `Object`, defaults and statics and abstract redeclarations of `Object` methods all leaving an interface functional, `this` in a lambda being the enclosing instance where an anonymous class's is not, and `filter` processing nothing before a terminal operation while `sorted` consumes every input before emitting one. Six of the twenty-four are proved by **not** compiling — a non-exhaustive switch expression, two unrelated defaults without an override, two overloads clashing on the same erasure, a subclass catch placed after its superclass, an assignment to a multi-catch parameter, and `List<Integer>` assigned to `List<Number>` — each pinned to the diagnostic the compiler actually reports rather than to the absence of a class file (#84).
- Fourteen more, taking the pack to **100 of 150** proved by the build. `stripTrailingZeros` producing a negative scale, `withDayOfMonth(31)` on April throwing rather than clamping, a leap day plus a year landing on the 28th, the dangling else binding to the nearest unmatched `if`, a `do` body running with a condition that was false from the start, a superclass method winning over an interface default, a record's component being a private final field with a public accessor and no setter, `LinkedHashMap.firstEntry()` in encounter order, `String::length` fitting `ToIntFunction`, `join()` throwing unchecked where `get()` throws checked, `startVirtualThread` returning a started virtual thread, `Files.readString` defaulting to UTF-8 rather than the platform charset, and a bundle key resolving through its parent (#84).
- Seventeen more questions of the expansion carry a verification program, taking the pack from 69 to 86 of 150 proved by the build. Among them: `BigDecimal` division without a rounding mode throwing rather than guessing a precision, `Math.round(-1.5)` being -1 and not -2, `throw null` compiling and then throwing, precise rethrow letting a method declare the two exceptions its body can actually throw, `Arrays.asList` writing through to the array while refusing to grow, a `TreeSet` comparator deciding membership instead of equals, an unmodifiable view seeing changes to the list behind it, `toMap` refusing a duplicate key, `computeIfAbsent` recording nothing when the function returns null, and `Files.copy` refusing an existing target. Each program prints booleans and ASCII tokens only, so the expected output does not depend on the platform or the default locale (#84).

## [0.2.0] - 2026-10-03

Adaptive Review. See the [release notes](docs/release/v0.2.0-release-notes.md) for what it does and what it does not.

### Fixed

- The deploy scripts explain a failed administrator sign-in instead of printing a stack trace. The bootstrap administrator is created only when the database has none, so pointing BOOTSTRAP_ADMIN_EMAIL at a different address later does nothing at all, silently, and the 401 that follows looks like a wrong password. The scripts now say that and suggest the fix, and the release environment guide calls the trap out next to the sentence that hides it.
- Answering a question did not refresh the review queue, the misconception counts, progress or history, which are all derived from attempts. Queries stay fresh for 30 seconds, and practising one question takes less, so a learner who practised a queued question and went straight back to the queue was shown the state from before they answered. Found by the new end-to-end test of the loop, which is the only place the two halves meet.

### Added

- Mock-exam foundation for 1Z0-830: an explicit 50-question / 120-minute / 68% practice blueprint, a balanced planner that selects five published questions from each of the ten current top-level topics and shuffles the full run, plus the architecture contract that keeps answer material hidden until a future persisted mock closes (#97, ADR 0015).
- `GET /api/review/misconceptions` and a section on the progress screen showing where a learner has been wrong while saying they were confident, per topic. **Attempts and distinct questions are counted separately on purpose**: three confident wrong answers to one question is one idea stuck, and three across three questions is a weak area, and a single number could not tell those apart. It needs the question bank rather than the revision alone, so a question corrected between two wrong answers still counts as one question. The page says in words that this is evidence of where to look and not a prediction about an exam, which keeps the product's one promise about progress intact (#90).
- An end-to-end browser test of the review loop: be wrong while confident, be told so in words, practise exactly that question, and watch it rest. The unit and integration tests covered each half and the journey between them was untested, which is what the release is for (#87).
- A review screen at `/review`: what is worth revisiting, grouped by topic, with the reason in words rather than a code — "Wrong, and you were sure" instead of `WRONG_WHILE_CONFIDENT`, and a sentence saying why that one deserves the most attention. The order the server sends is the order shown, because the reason is the answer and there is no score to sort by. The empty state separates three situations that would otherwise read identically: nothing is due yet because answers are resting, nothing has been attempted in the topics studied, and nothing at all (#89).
- A session can be started from chosen questions: `POST /api/study/sessions` accepts `revisionIds`, which is how a learner practises exactly what the review queue listed instead of a fresh draw from the topic. Choosing replaces both the selection and the count, and every chosen revision must be published in that topic — choosing is not a way around the eligibility rule, and a revision from elsewhere is refused with `question_not_available`. The same question twice is refused with `duplicate_question` rather than failing on a database constraint. A session belongs to one topic, so practising happens a topic at a time (#89).
- `GET /api/review/queue`: the learner's review queue, derived from their own attempts on read rather than kept as scheduler state, so it is always reproducible from evidence they can already see and there is nothing to drift (ADR 0013). Every item states **why** it is there — `WRONG_WHILE_CONFIDENT`, `WRONG`, `RIGHT_BUT_UNSURE` or `DUE_FOR_RECALL` — as a stable code with the wording left to the client, and the order is the answer rather than a published score. A question answered correctly and confidently rests for a day, doubling with each consecutive confident-correct answer up to 64 days, and any wrong answer resets it. The queue also reports how many questions are waiting and how many were never attempted, so an empty queue can say "nothing is due yet" rather than "nothing to review" (#88).
- The review queue is measured against a budget, which is what makes ADR 0013 honest rather than hopeful. The measurement seeds a history first, because the cost depends on it and a number without the history size means nothing, and **it immediately found a defect**: the first implementation resolved the question behind every attempt one at a time, so cost grew linearly with attempts and the queue was an order of magnitude slower than every other read. Resolving each distinct revision once made it flat — 1408 attempts now cost the same as 610, and p50 at 610 went from 248 ms to 20 ms. Budget 500 ms at the 95th percentile, enforced by CI with 200 seeded attempts (#91).
- `AttemptFact` now carries the revision and the confidence, because a review queue has to know which question was answered and how sure the learner was. Wrong while confident is a misconception rather than a gap, and it is the reason the product asks for confidence at all. `Confidence` moved to the study module's public API for it, and `review` is a new module that may read `study`, `questionbank` and `preparationcatalog` and nothing else.
- Expanded the Java SE 21 (1Z0-830) authorial question pack from 20 to 60 questions, six per topic. The 40 additions are original questions grounded in the Java SE 21 specifications and API documentation rather than copied or derived from third-party practice banks; they remain explicitly unreviewed until a person completes the technical review recorded by the generated packet.
- Expanded the same pack again from 60 to 100 questions, reaching ten questions per topic. The newest 40 remain original, specification-backed drafts; ten include runnable Java 21 verification programs (one per topic) and thirty are conceptual. All 80 post-initial-pack questions remain explicitly unreviewed until a person records a technical review.
- Expanded the Java SE 21 authorial bank from 100 to 150 questions, reaching fifteen per topic. The newest 50 are original specification-backed drafts; twenty include runnable Java 21 verification programs (two per topic) and thirty are conceptual. All 130 questions added after the initial reviewed pack remain explicitly unreviewed.

## [0.1.0] - 2026-10-02

The first release: Study Core. See the [release notes](docs/release/v0.1.0-release-notes.md) for what it does and what it does not.

### Fixed

- Four web tests asserted focus the instant a notice's text appeared, but the focus arrives in an effect, which can be a render later. One of them failed on a loaded CI runner while passing locally. They now wait for the focus, which is the actual requirement: the person ends up on the notice (#13, #14).
- `just --list` showed the wrong description for any recipe with a multi-line comment, because `just` takes the **last** comment line: `scan` was listed as "it means nothing on other systems". The summary is now the last line of each of those blocks, which is what the listing reads.
- Recipe arguments were interpolated into the shell unquoted, so `just import-content a@b.com 'a long password'` passed the password as four separate arguments and the command failed with a policy error that pointed nowhere near the cause. They now go through `quote()`.
- The `justfile` recipes failed on Windows outside Git Bash: `bash` on the PATH there is the WSL launcher, and a WSL distribution has no Docker unless its integration is on, so `just demo` from PowerShell could not reach Docker at all. Git Bash is now named outright for Windows, with the override documented (#15).
- The development `compose.yaml` could not start PostgreSQL at all: it mounted the data volume at `/var/lib/postgresql/data`, which the pinned PostgreSQL 18 image refuses, even on an empty volume. It now mounts at `/var/lib/postgresql`, under a new volume name so a volume written by an older image is left alone rather than reused.
- `deploy/verify-release.sh` asserted exact counts for the rate-limit check, so it only passed against a stack whose throttle bucket was untouched. It now asserts the property that matters, that a forged `X-Forwarded-For` does not get around the limit, which holds whatever the bucket already holds.
- The historical-integrity end-to-end test asserted fixed revision numbers, so it only passed on a fresh database and failed on a second run against the same one. It now states the rule it is really about: exactly one revision is published, it carries the correction, and the revision the learner answered is retired (#15).
- Failures the web framework raises before a controller runs (an unknown path, a method or content type the endpoint does not take, an unacceptable representation) now answer with the same problem body as every other error: a stable `code` and the request id, and none of the framework’s own text. They used to leave both out. Found by the new error inspection (#15).
- Security updates found by the first image scan: Tomcat 11.0.25 (a critical advisory in 11.0.24), Jackson 3.1.7 and 2.21.7 (high advisories), and operating-system package upgrades in both images (#15).
- Built assets are no longer inlined as `data:` URIs, which a strict Content Security Policy blocks; fonts would have failed to load in production (#15).
- Ending a study session early now moves focus to the confirmation and back, instead of leaving keyboard and screen-reader users on a button that had disappeared (#14).
- Flyway now keeps its history table in `public` regardless of the database user name. With the documented user `certforge`, the schema of the same name became the current schema after the first start, so readiness reported the schema as not migrated and the next start failed.

### Added

- A `justfile` of the commands that were scattered through the documentation, grouped and listed by `just` on its own: `just demo` builds and starts the whole thing and publishes ten clearly labelled demo questions, so a fresh installation has something to practise on; plus `up`, `down`, `logs`, `check`, `e2e-release`, `verify`, `baseline`, `rehearse-restore`, `scan` and the content and contract tasks. The demo questions go through the real editorial workflow, with the reviewer separation the release enforces, so seeding also exercises it (#15).
- The Maven wrapper, so `./mvnw` works without Maven installed and pins the version CI uses as well.
- ADR 0010 (**proposed**, awaiting a decision): the arrangement for the first deployment, written as recommendations with their reasoning so it can be accepted or changed: TLS terminated in front of the web container, one backend instance until rate limiting has a shared store, daily off-host backups kept 30 days and restored for real quarterly, and stated recovery objectives of 24 hours of data and one working day to be back (#15).
- Catalog inspection in the editorial desk, for administrators: tracks, exam versions and the topics mapped to each with their objective wording, plus a plain statement of what can be published where, since publishing binds a revision to the active exam version of its topic and to that exam's Java release. Read-only, because in this release the catalog is created by migration (#14).
- Keyboard and screen-reader checks in CI: every screen is walked with Tab (each control reachable, a visible focus ring on each, the skip link first and working, a confirmation that takes the focus and gives it back), and the accessibility tree of the main screens, which is what a screen reader announces, is asserted. What a person still has to judge is now narrower and is written down in the demonstration scripts (#13, #14, #15).
- The content pack build now checks that the answer key agrees with what the code does: when an option carries the text the program prints, that option must be the one marked correct. It verified the program and the key separately before, so a question could print one thing and mark another as the answer (#8).
- Accessibility checks now cover **both colour schemes** (axe runs once per scheme on every page the end-to-end suite visits, measuring with reduced motion so it does not sample the 150 ms colour transition) and WCAG 2.1 reflow: no page may need sideways scrolling down to a 320 pixel width (#13, #14, #15).
- A content review packet for the initial question pack, generated from it (`content/build-review-packet.mjs`): each question as the learner sees it, the answer key, reasons and references, the output the build verified, and the content-policy checks as boxes to tick. CI fails if it is out of date (#8, #15).
- The technical review of the initial question pack, done on 2026-10-02, is recorded in `content/java-se-21/review.json` with the reviewer, the date, the method and what the review does not establish. Each reviewed question carries a digest of the text a reviewer judges — the prompt with its code, the options, the answer key, the explanations, the rationale and the references — and a second one of the output the build proved, so **a question edited later counts as unreviewed again** instead of inheriting the verdict: the packet marks it, and because CI compares the committed packet with a fresh build, it cannot reach `main` still claiming the old review. The two digests are weighed differently on purpose. Changing the text, making the program print something else, or deleting the program all lose the review. **Writing a program for a question that had none keeps it**, and is noted as better supported than when the verdict was given: nothing the reviewer read changed and the claim now has a program behind it, so folding the two together would have marked a question unreviewed for being verified — punishing the exact move ADR 0011 wants to encourage. Reformatting the JSON changes nothing either, because the digest covers what was read, not how the file was written (#8).
- The content pack build can verify a **module graph**, not only a flat set of sources. A question with a `modules/` directory is compiled with `--module-source-path` and run with `--module`, with the single `Main.java` under it naming the entry point. Some claims are only true of modules — whether `requires transitive` makes a dependency readable, what `exports` and `opens` each permit — and flat compilation on the class path cannot show any of them, so those questions had no mechanical backing at all.
- `t07-requires-transitive` is no longer conceptual: it carries three modules where `app` requires only `lib`, uses a type from `util`, and compiles because `lib` declares `requires transitive util`. Remove the `transitive` and the build fails with `package u is not visible`, so the verification establishes the answer rather than decorating it. It kept its recorded review, which is the split digest doing its job. Three questions now carry nothing mechanical instead of four, and the review packet derives that list rather than repeating it, so it cannot go stale again.
- The review packet now shows the program behind a question whose code the learner never sees, because a reviewer cannot judge whether a proof is a proof without reading it, and marks in the question table whether the verified code is shown or hidden (#8).
- References in the question pack are now checked against the three sources that are allowed to be one — the Java SE specifications, the API documentation and JEPs — and the two that are versioned must be scoped to the question's declared release. The only previous check was the `https://` prefix, which a dead link, a blog post or the Java 17 page all satisfy, while the content policy asks for references "sufficient for independent verification" and ADR 0005 forbids fabricating them. Proven to fail on all three: wrong release in the API URL, wrong specification version, and an unofficial site. What no check can do is tell whether a reference supports the claim; that stays with the reviewer (#8).
- ADR 0012 (**proposed**, awaiting a decision): translate the interface to Brazilian Portuguese and keep the question text in English. The product's language had never been decided anywhere — the app is English only by drift, while the documentation is deliberately bilingual. The reasoning for the split is that the exam is sat in English and its wording precision is part of what it tests, a translated question is new content needing its own review rather than a copy, and the references are English and normative. It also records the cost, which is not the strings: 97 browser assertions and the unit tests find elements by their English accessible name, and those names are the accessibility guarantee, so translating means reworking the suites that are the release's evidence — hence not in `v0.1.0`. #74 carries the plan.
- ADR 0011 (**proposed**, awaiting a decision): grade each question by the evidence behind it, so the human review asks only what the machine cannot supply. Seventeen of the twenty questions carry a program the build runs and checks against the answer key; three carry nothing mechanical, and ADR 0005 asks the same undifferentiated review of both. It also records what was rejected and why, including letting an official reference stand in for human review — which would exempt exactly the questions with the least evidence — and using licensed practice material as an answer key, which is both not ours to derive from and a weaker source than the specification and the compiler.
- `content/private/`, ignored by git, for study material a maintainer holds a licence to but no right to redistribute. CI fails if any file under it is ever tracked, because `.gitignore` only asks and a `git add -f` or a stray `git add -A` gets past it. This repository is public and Apache-2.0, so a file committed under `content/` is not merely published but sublicensed to everyone who clones it. The content policy now says what it governs — published content — and the authoring guide covers the two ways this leaks anyway: committed screenshots captured from a running stack, and writing your own version of someone else's question into the authorial pack, which is derivation and which no test can catch.
- `just publish-content` takes the reviewed question pack through the real editorial workflow — create, submit, approve, publish — carrying the recorded verdict as the approval comment and the record's `checklist` as what the reviewer attests to, and `just reviewer` creates the second account approval needs. It automates the typing, not the judgement: a question whose recorded digest no longer matches is **held back** rather than published, and the reviewer account is never invented, because a reviewer this script made up would be a lie in the provenance of real content. It also refuses a reviewer that is the author and skips prompts already in the bank, so a second run tops up instead of duplicating (#8, #15).
- Release documentation: demonstration scripts for the learner and editorial journeys with screenshots (and a script for what only a person can check), draft release notes, a readiness review that maps each acceptance criterion of #15 to its evidence and lists the blockers, a threat model brought up to date with what was built and found, and backup, rollback, reconciliation and incident-response procedures in the operations guide, the first two exercised in CI (#15).
- Release gates in CI: a performance baseline with budgets (one learner, sequential, plus backend startup), a backup and restore rehearsal that compares every table, a bundle size budget, `npm audit`, secret scanning of the whole history (gitleaks) and CodeQL for the backend and the web app; and a migration upgrade test that keeps a reviewed revision across the latest change (#15).
- Release validation that runs in CI: an authorization matrix generated from the application’s own request mappings (an endpoint without an access rule fails; each role is refused what it lacks and admitted to what it has; state-changing endpoints refuse a missing CSRF token), an answer-privacy journey in a real browser (responses, page, storage, cache headers, direct API access, built bundle), a historical-integrity journey (an answer keeps showing the revision the learner saw after the question is replaced), and an inspection of errors, metrics and logs of the running stack (#15).
- A release-like environment: backend and web images, an nginx proxy with a strict Content Security Policy and security headers, PostgreSQL, and a `release` CI job that scans the images, checks the proxy (including that a forged `X-Forwarded-For` cannot get around rate limiting) and runs the whole end-to-end suite against the images (#15).
- Editorial history by name: the editorial view of a question now says who wrote, reviewed and published each revision (by email address, staff-only endpoints). A review records the content-policy checklist items the reviewer ticked (`checklist`, optional, fixed codes, migration V11); it is shown in the review notes and does not gate approval. The web app uses both (#14).
- Comparison of a revision with the one before it (word by word, field by field, announced in words as well as marked) and protection of unsaved edits in the question editor, by link, back button or closing the tab (#14).
- Review and publication in the web app: a reviewer reads the question as the learner will see it and approves it or sends it back with a comment; an administrator publishes (after a confirmation) or retires a revision; an author starts a new revision of a published question. Covered end to end by a test that takes one question from draft to published through three accounts (#14).
- Editorial desk in the web app: question queue with status filters, the draft editor (save unfinished work, send for review with a list of what is missing that links to each field), and a read-only revision view that shows the question as the learner will see it before the answer key. Staff-only, shown by permission (#14).
- A shared visual system (editorial desk look, light and dark tokens, bundled fonts) applied to the whole web app, and fenced code blocks in questions now render as code for learners and reviewers. See the web interface guidelines (#14).
- Learner history, session review and topic progress pages, and end-to-end tests with Playwright and axe on desktop and mobile viewports, run in CI against the real backend and PostgreSQL (#13).
- Learner study flow in the web app: start a practice session from a topic, resume the one in progress, single and multiple choice questions with confidence, idempotent submission with feedback, explanation and references, finish or end a session, and expired-session states, with focus managed across questions and results (#13).
- Learner web app foundation: a contract-first React client generated from the backend OpenAPI contract, sign-in and registration, track browsing, accessible layout with automated checks, and a web CI job (#13, ADR 0009).
- Persisted audit trail for editorial transitions, request correlation, a single safe error contract, metrics, liveness and readiness probes, and an operations guide with incident triage (#12).
- Learner attempt and session history with keyset pagination, and rebuildable topic progress with reconciliation (#11).
- Idempotent answer submission with server-side grading, immutable attempt evidence, and answer disclosure only after an accepted submission (#10).
- Topic-focused study sessions with an immutable question snapshot, lazy expiration, one session in progress per topic, and learner-safe payloads (#9).
- Initial authorial Java SE 21 content pack (20 questions, verified code), content importer and content authoring guide. The pack awaits human technical review and is not published (#8).
- Versioned question bank with immutable revisions, the editorial lifecycle, database-enforced immutability and learner-safe projections (#7).
- Preparation catalog with the Java certification profile, exam versions, stable topics and seeded Oracle Java SE 21 (1Z0-830) taxonomy (#6).
- Identity, session authentication, role and permission authorization, and abuse protection (#5, ADR 0008).
- Enforced modular monolith boundaries with Spring Modulith: initial modules, declared allowed dependencies, architecture tests in CI, and module conventions (#4).
- Product vision and principles.
- Explicit scope and non-goals.
- Release roadmap from `v0.1.0` through `v0.7.0`.
- Detailed `v0.1.0` Study Core definition.
- Initial domain model and modular architecture.
- Editorial content policy and lifecycle.
- Security and future runner threat model.
- Initial architecture decision records.
- Contribution and definition-of-done rules.
