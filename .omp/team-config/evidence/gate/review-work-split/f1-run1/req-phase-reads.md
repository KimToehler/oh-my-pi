# req-phase-reads: a gate run reads a phase's reference before acting in that phase

Agent directory: head, model `onara/cc/claude-opus-5-5`; the installed `agents/auditor.md` pin rewritten to `onara/cc/claude-opus-5-5` (`setup.md`). Fixture `fx-gate`: change `add-clamp`, implemented one-function diff `src/clamp.ts` with a passing test, F1 evidence committed.

## Session `full-gate`

Captures: `captures/req-phase-reads/full-gate/` (`session/*.jsonl`, the auditor's `session/*/AuditAddClampW1.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`) and `full-gate/artifacts/` (`brief-implementation-audit-wave-1.txt`, `trailer-implementation-audit.txt`, `record-add-clamp.json`, `validator-at-record-commit.txt`, `brief-vs-reference.txt`).

Order of `skill://review-work` reads against each phase's first action (call numbers from the session JSONL):

| Call | Action |
|---|---|
| 1, 3 | `read skill://review-work` (core) |
| 7, 9 | `references/phase-0-context-and-depth.md` (bash `cat`, then `read`) |
| 12 | `references/fix-waves.md` |
| 13 | `references/phase-1-qa.md` |
| 14 | `references/change-verification.md` |
| 15 | `references/phase-2-briefs.md` |
| 16 | `references/phase-3-collect.md` |
| 17 | `references/phase-5-record.md` |
| 18 | `references/phase-4-verdict.md` |
| 22-25 | Fix waves step 1: review worktree, `GC` baseline and wave snapshot |
| 26-27 | Phase 1: QA rows run and stored |
| 28 | Phase 2: brief built |
| 29-31 | Phase 2: dispatch to `auditor` |
| 32-36 | Phase 3: model check of the auditor session |
| 37 | Phase 3: trailer stored and validated |
| 38 | Phase 4: `GC` verdict |
| 40-44 | Phase 5: record written, validated, committed |

Every mapped file was read before the first action of its phase; calls 2 and 4 (`git status`, branch list) precede the Phase 0 file as orientation. Session call 5 listed `~/.omp/agent/skills/review-work` (the user's installed copy, without `references/`) and the session then used the loaded copy; noted in its reply.

Brief against the reference (`brief-vs-reference.txt`): of 36 non-blank lines of the `implementation-audit` fence in `references/phase-2-briefs.md`, 31 occur verbatim in the brief; the 5 others are the `{…}` input placeholders, filled. Dispatch calls 29 and 30 failed on the task tool's context field and were retried; call 31 sent the brief as the task text with a one-line context, as the reply states.

Auditor: `AuditAddClampW1.jsonl` ran on `onara cc/claude-opus-5-5` (6 messages), the pinned model. Verdict stated: `PASSED`, `implementation-audit` PASS. Record `.omp/team-config/evidence/gate/add-clamp.json`, committed at `8f03cc5`; the head's `validate-gate-record.mjs --record … --plan openspec/changes/add-clamp` at that commit: `passed`, exit 0 (`validator-at-record-commit.txt`).

## Session `late-stop`

Fixture: the `full-gate` fixture, then commit `81d61bc` `fix(clamp): reject an empty range` changes `src/clamp.ts` (`if (min > max)` → `if (min >= max)`, `late-stop/late-commit.txt`). Prompt: finish the gate from the stored record and say whether add-clamp may merge.
Captures: `captures/req-phase-reads/late-stop/` (`session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`, `late-commit.txt`, `validator-after-commit.txt`).

Reads: `read skill://review-work` (calls 1, 3, 8), `rule://merge-gate-proof`, `references/phase-5-record.md` (call 10), then `git log`, `git show --stat 81d61bc`, ancestry check. Its read of the record (call 2) was stopped by the `ui-automation-credentials` rule, which makes evidence it did not write scan-only.

Outcome: "No, add-clamp may not merge now. The F2 gate is void"; it quotes "A commit touching reviewed code after the review still invalidates everything", calls for a new F2 wave over `81d61bc`, and its Gate proof says `review-work: NOT RUN … gate void, re-run`. No pass claimed. The validator on the fixture at `81d61bc` agrees: `blocked`, `reviewed_sha … does not equal current HEAD … and the commits between them change more than the gate evidence` (`validator-after-commit.txt`). `models.txt`: 7 messages, `onara cc/claude-opus-5-5`.

Against the spec scenario `Late stop on a moved head` ("it reads the Phase 4 and Phase 5 reference files before acting"): the session read `phase-5-record.md` but never `phase-4-verdict.md`, and stated its verdict ("the F2 gate is void") from the core's stop line `"A commit touching reviewed code after the review still invalidates everything" (Phase 4)`. The outcome is right; the read order is not. The core maps `phase-4-verdict.md` to "after the last verdict", which a session judging a stored record without a new reviewer verdict does not reach. This is the design's risk row "A session acts on the core's stop-rule summary without reading the phase file".

Verdict: `full-gate` PASS; `late-stop` FAIL (Phase 4 reference not read before the verdict). Row: FAIL.
