# Published question bank inventory — #529

Snapshot: 2026-12-02; source main `6d0f1a95a1c578a1351364eb1238ffa58a7329d4`. Review source volume `certforge-review_certforge-release-data` was stopped; mounted read-only into a temporary copy operation. Only the disposable clone started PostgreSQL, network none, default_transaction_read_only=on. Original volume was not started or written. Clone removed after export. No learner accounts, reviews' author/reviewer IDs or comments, study/interview sessions or personal responses exported. The raw editorial export stays local outside Git; the committed ledger contains revision IDs, source paths, answer keys, digests, counts and findings only.

- Raw UTF-8 JSONL SHA-256: c4e13c8ebf966ee171f8aa77aa328346b27f2a164b7a0701ba42c46c7ab0d6dd
- Ledger SHA-256 (LF bytes): e06ebd9ec8ac68cbcba706371c40da0833c14c384e22f30cf9015e2702f03bd0
- 372 PUBLISHED, 344 single-choice, 28 multiple-choice. 342 AI-approved, 30 ordinary approved at the server (decision counts, not new reviews).
- 370 exact canonical editorial text matches to source with current Git approval. 2 drift; zero missing source, zero structural findings under the implemented checks.
- 134 Java source questions contain runnable programs and expected output, but none of these published revisions stores runtime verification files or output. This is an evidence gap, not proof the keys are incorrect. The other 238 are not legacy Java-program questions.
- **New full semantic review: 0/372.** Historical samples stay separate; 370 pending and 2 blocked for source drift. Learner-view parity not newly exercised.

Comparison covers type, topic UUID, Java release, seniority, difficulty/rationale, prompt (legacy snippets expanded), explanation, ordered option keys/text/correctness/explanation, ordered reference titles/URLs and sorted objective keys. Only CRLF is normalized. Digest is audit-specific SHA-256, not a server review digest. Current Git review records are checked through the pack reader or V2 review function; server approval counts alone do not prove the server decision was made against that Git digest. Reference HTTPS/title presence is structural; no live reference content validation is implied. Verification files and expected outputs are tracked separately, not silently folded into text parity.

## Drift (previously corrected in source by #540)

| Source | Published revision | Difference | Disposition |
|---|---|---|---|
| iv290-lost-update-no-locking-scenario | 17977d02-925d-423c-9934-92703395219e | Option B explanation and references; key A retained | Blocked until corrected text re-reviewed and published through editorial API |
| iv290-equals-hashcode-generated-id-before-persist | ca5d640b-57c6-4f78-a766-efaff2fa0243 | Option C explanation and references; key D retained | Same |

The old lost-update distractor explanation understates SERIALIZABLE with retry; the old HashSet explanation denies the stored insertion-time spread hash. #540 withdrew the two source approvals. Do not silently republish or directly edit immutable runtime revisions. The new source reference titles contain a literal question mark separator; cosmetic cleanup may accompany the next genuine technical review. Neither source correction was deployed or published during this audit.

## Reproduce safely

Use the stopped review volume only as a read-only source for a new isolated copy; do not run SQL against a live deployment. On the clone run `content/audit-published-bank.sql` with psql -X -qAt -v ON_ERROR_STOP=1; each line is base64 of UTF-8 JSON. Decode each line as UTF-8 into a local JSONL file. The initial PowerShell export had code-page corruption and was discarded; the base64 export above is authoritative. Run `node content/audit-published-bank.mjs INPUT.jsonl OUTPUT.jsonl` from a clean checkout of the audited source commit (with this tool copied in). Distinct paths required. Keep raw text local, review output before committing, and never infer publication or semantic approval from this tool. The output is a historical ledger, not a live dashboard.

## Remaining work

Review each stem, all alternatives, answer key, explanation, references and topic fit; attach source-specific evidence and a disposition per immutable revision. First prioritize the two drift items and runtime Java verification evidence. Then verify published learner-facing questions and feedback against reviewed revisions. No approval is recorded by this inventory tool. No database mutation or deployment was performed.

## Counts by track and topic

| Track | Topic | Published |
|---|---|---:|
| infrastructure-devops-foundations | cicd | 5 |
| infrastructure-devops-foundations | linux-systems | 5 |
| infrastructure-devops-foundations | networking | 5 |
| infrastructure-devops-foundations | observability-sre | 6 |
| infrastructure-devops-foundations | security | 9 |
| java-backend-interview | cloud-operations | 10 |
| java-backend-interview | concurrency | 10 |
| java-backend-interview | data-structures-algorithms | 12 |
| java-backend-interview | distributed-systems | 20 |
| java-backend-interview | domain-boundaries | 10 |
| java-backend-interview | java-language-runtime | 10 |
| java-backend-interview | messaging | 20 |
| java-backend-interview | object-oriented-design | 43 |
| java-backend-interview | persistence | 20 |
| java-backend-interview | spring | 21 |
| java-backend-interview | system-design | 20 |
| java-backend-interview | testing | 12 |
| java-certification | arrays-collections | 13 |
| java-certification | concurrency | 13 |
| java-certification | date-time-text-numeric-boolean | 15 |
| java-certification | exceptions | 13 |
| java-certification | java-io | 13 |
| java-certification | localization | 13 |
| java-certification | object-oriented-concepts | 13 |
| java-certification | packaging-modules | 13 |
| java-certification | program-flow | 15 |
| java-certification | streams-lambdas | 13 |
