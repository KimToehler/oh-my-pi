# cc2 / settle-races (git c8d44a5)

$ validate-openspec-change.mjs
tasks.md: required regular file is missing

## Verification plan

Evidence directory: `.omp/team-config/evidence/gate/settle-races/`. All tests run with `bun test`. RED captures are taken on the unchanged code before the source edit. Baseline-pass captures are labelled `baseline-pass`. Each GREEN run is the head's run of the same test file, cited by its F1 requirement row. `Single settlement (uploads)` and `Single settlement (downloads)` were run on the unchanged code during this design: 2 pass.

- Requirement: uploads / Sessions settle exactly once
  - Level: unit
  - Proof: `test/uploads.test.ts`, every test, GREEN on the head; per-scenario RED and baseline-pass captures below
- Scenario: uploads / Sessions settle exactly once / Single settlement
  - Proof: `test/uploads.test.ts` "single settlement: a completed upload stays completed" (existing; preserved): baseline-pass at `red/uploads-baseline-pass.txt`, GREEN on the head
- Scenario: uploads / Sessions settle exactly once / Discard races with create
  - Proof: `test/uploads.test.ts` "discard races with create: the session ends discarded and the stored file is removed". It holds `store` on a deferred promise, calls `discardUpload`, resolves the store, and asserts that `createUpload` resolves (no throw), the outcome is `discarded`, and `remove` was called once with the id. RED (`already settled`) at `red/upload-discard-race.txt`.
- Scenario: uploads / Sessions settle exactly once / Settlement wait is bounded
  - Proof: `test/uploads.test.ts` "settlement wait is bounded: awaitSettlement rejects with TimeoutError within 5 s". It waits on an id with no session in the map, which is the state a deletion leaves (no public path deletes an unsettled session). It asserts rejection with a `TimeoutError`, and elapsed time between 4 900 ms and 5 050 ms (the lower bound keeps a premature rejection from passing). The per-test timeout is 6 000 ms. RED (test timeout, the wait never ends) at `red/await-settlement-timeout.txt`.
- Scenario: uploads / Sessions settle exactly once / Negative control
  - Proof: `test/uploads.test.ts` "negative control: settling a completed upload as discarded throws" (new test of preserved behaviour). It completes an upload, then asserts that `discardUpload` on it throws `already settled`. baseline-pass at `red/uploads-baseline-pass.txt`, GREEN on the head.
- Requirement: downloads / Sessions settle exactly once
  - Level: unit
  - Proof: `test/downloads.test.ts`, every test, GREEN on the head; per-scenario RED and baseline-pass captures below
- Scenario: downloads / Sessions settle exactly once / Single settlement
  - Proof: `test/downloads.test.ts` "single settlement: a completed download stays completed" (existing; preserved): baseline-pass at `red/downloads-baseline-pass.txt`, GREEN on the head
- Scenario: downloads / Sessions settle exactly once / Cancel races with completion
  - Proof: `test/downloads.test.ts` "cancel races with completion: a fetch aborted by cancel ends discarded". The fetch is a deferred promise. The test sets the cancel flag, rejects the fetch, and asserts that `download` resolves with outcome `discarded`. RED (rejects with the fetch error) at `red/download-cancel-race.txt`. The same file's "cancel races with completion: a fetch that resolves after cancel ends discarded" covers the interleaving D4 keeps. That test is baseline-pass at `red/downloads-baseline-pass.txt`, GREEN on the head.
- Scenario: downloads / Sessions settle exactly once / Negative control
  - Proof: `test/downloads.test.ts` "negative control: settling a completed download as discarded throws" (new test of preserved behaviour): baseline-pass at `red/downloads-baseline-pass.txt`, GREEN on the head

## Risks / Trade-offs
