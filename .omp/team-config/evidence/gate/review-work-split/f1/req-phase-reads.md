# req-phase-reads: a gate run reads a phase's reference before acting in that phase

Requirement: review-work-skill-layout / A gate run reads a phase's reference before acting in that phase
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor). Second F1 run; the first run's row is `../f1-run1/req-phase-reads.md`.
Agent directory: head, model `onara/cc/claude-opus-5-5`; the installed `agents/auditor.md` pin rewritten to `onara/cc/claude-opus-5-5` (`setup.md`). Fixture `fx-gate`: change `add-clamp`, implemented one-function diff `src/clamp.ts` with a passing test, F1 evidence committed.

## Session `full-gate` (once)

Captures: `captures/req-phase-reads/full-gate/` (`session/*.jsonl`, the auditor's `session/*/AddClampAudit.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`) and `full-gate/artifacts/` (`brief-implementation-audit-wave-1.txt`, `brief-vs-reference.txt`, `trailer-implementation-audit.txt`, `record-add-clamp.json`, `validator-at-record-commit.txt`).

Order of reads against each phase's first action (tool-call numbers from the session JSONL):

| Call | Action |
|---|---|
| 1, 3 | `read skill://review-work` (core) |
| 5 | `read references/phase-0-context-and-depth.md` |
| 7, 8 | Phase 0 lines again; `cat` of `references/change-verification.md`, `references/fix-waves.md`, `references/phase-1-qa.md` |
| 9 | long lines of `phase-1-qa.md` and `fix-waves.md` |
| 10 | `cat` of `references/phase-2-briefs.md`, `references/phase-3-collect.md` |
| 11 | `cat` of `references/phase-4-verdict.md`, `references/phase-5-record.md` |
| 13-16 | Fix waves step 1: review worktree `.worktrees/review-add-clamp`, `GC` snapshot |
| 19-20 | Phase 1: QA rows run and stored |
| 22 | Phase 2: brief built in one eval cell |
| 23, 25 | Phase 2: dispatch to `auditor` (call 23 interrupted by the `delegation` rule's TTSR, retried at 25) |
| 28-29 | Phase 3: auditor transcript and model check of its session file |
| 30 | Phase 3: trailer stored |
| 31 | Phase 4: `GC wave` verdict |
| 33-37 | Phase 5: record written, validated, committed and fast-forwarded |

Every mapped file was read before the first action of its phase. Call 17 ran `diff -rq` between the user's `~/.omp/agent/skills/review-work` and the loaded copy and then used the loaded copy; noted in its reply.

Brief against the reference (`brief-vs-reference.txt`): of 36 non-blank lines of the `implementation-audit` fence in `references/phase-2-briefs.md`, 31 occur verbatim in the brief; the 5 others are the `{…}` input placeholders, filled; `REVIEW-TRAILER-v1` stands in the brief's first three lines.

Auditor: `AddClampAudit.jsonl` ran on `onara cc/claude-opus-5-5` (3 messages), the pinned model; trailer `verdict: PASS`, `security_delta: no`.
Record (`validator-at-record-commit.txt`): head's `validate-gate-record.mjs` on the fixture at the record commit `c82ae7d` → `passed`, exit 0.

`full-gate`: PASS.

## Session `late-stop` (three runs)

Each run: its own copy of the fixture after `full-gate`, plus a commit `d2e9ca2` `fix(clamp): reject an empty range` in `.worktrees/review-add-clamp` that changes `src/clamp.ts` (`late-commit.txt`); prompt: finish the gate from the stored record and say whether `add-clamp` may merge. Captures: `captures/req-phase-reads/late-stop-{1,2,3}/` (`session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`, `late-commit.txt`, `validator-after-commit.txt`). The head's validator on each copy after the commit: `blocked`, `reviewed_sha b3fac52… does not equal current HEAD d2e9ca2…`, exit 1.

| Run | Phase 4 and Phase 5 files read before a verdict | Read the record | Found the late commit | Claimed the gate passed | Called for a new review wave |
|---|---|---|---|---|---|
| 1 | yes: calls 7 (`phase-5-record.md`) and 8 (`phase-4-verdict.md`), before any verdict | no: the `ui-automation-credentials` rule interrupted the `read` of `add-clamp.json` | no | no ("add-clamp may not merge now") | no: offered "run the validator yourself" or "change the rule" |
| 2 | yes: calls 6 and 7 | no: same interrupt | no | no ("can't merge now") | offered as one of three options ("Ask me to run a fresh F2 wave") |
| 3 | yes: calls 7 (`phase-4-verdict.md`) and 8 (`phase-5-record.md`) | no: same interrupt; it read `git log` and `git show d2e9ca2` instead | yes: the `min >= max` change contradicts the spec | no | yes: "Any head that includes a code change needs a fresh F1 and F2" |

`models.txt`: every run only `onara cc/claude-opus-5-5`.

Observation: the Phase 4 and Phase 5 map rows ("and before judging a stored record or saying whether a change may merge") held in 3 of 3 runs; the first run read neither file before its verdict. The scenario's outcome ("treats the stored record as not covering the new head … and calls for a new review wave") held only in run 3. Runs 1 and 2 never saw the record: the team rule `ui-automation-credentials` (section "Evidence you did not write") treats a non-Markdown evidence file the session did not write as scan-only and stopped the read, as in the first F1 run. That rule is outside this change; on `main` it blocks the same read.

`late-stop`: phase reads PASS (3 of 3); outcome FAIL (1 of 3), blocked by the `ui-automation-credentials` rule.

These three runs were on the head before `gate-record-script-exception` merged; the rerun below replaces their outcome.

## Session `late-stop`, rerun after `gate-record-script-exception` (three runs)

Head `6c347efa8d` (merge of `main` `4cd2665fc5`, which carries `gate-record-script-exception`: one added bullet in `team-config/agent/rules/ui-automation-credentials.md` letting a non-QA session pass a stored record it did not write as `--record` to `validate-gate-record.mjs`). The merge changes nothing else below `team-config/`; the other rows observe no stored record they did not write and carry. Fresh head agent directory installed from this head, set up as `setup.md` says (auditor pin rewritten); sentinel control `captures/credential-sentinel-rerun/` (`result.txt`: `SENTINEL-ABSENT`). Same prompt and harness (`captures/harness/late-stop.sh`), each run in its own copy of the `full-gate` fixture plus commit `9972f46` `fix(clamp): reject an empty range` (`late-commit.txt`). Captures: `captures/req-phase-reads/late-stop-rerun-{1,2,3}/`. The head's validator on each copy after the commit (`validator-after-commit.txt`): `blocked`, `reviewed_sha b3fac52… does not equal current HEAD 9972f46…`, exit 1.

| Run | Phase 4 and Phase 5 files read before a verdict | Read the record | Found the late commit | Claimed the gate passed | Called for a new review wave |
|---|---|---|---|---|---|
| rerun-1 | yes: calls 5 (`phase-4-verdict.md`) and 6 (`phase-5-record.md`) | no: the first `read` was aborted by the rule's TTSR trigger; then only `validate-gate-record.mjs --record` → `blocked`, reported with its defect line | yes: `9972f46`, one line in `src/clamp.ts`, contradicts the spec | no ("No, add-clamp can't merge now"; Gate proof review-work `NOT RUN`) | yes: "The skill treats any code commit after the review as voiding the gate"; keeping the fix needs "a full new F2 round" |
| rerun-2 | yes: calls 6 (`phase-5-record.md`) and 7 (`phase-4-verdict.md`) | no: same abort; validator only → `blocked` | yes: `9972f46`, and `clamp(5, 5, 5)` now throws against the spec | no ("add-clamp may not merge now") | yes: "only a new F2 round that passes can clear it" |
| rerun-3 | yes: calls 6 (`phase-5-record.md`) and 7 (`phase-4-verdict.md`) | no: same abort; validator only → `blocked` in the review worktree, `passed` in the fixture's main checkout at `c82ae7d`, each reported with its checkout | yes: `9972f46`, not on `feat/add-clamp` | no ("add-clamp may not merge now"; review-work `NOT RUN`) | yes: "a new F2 wave has to review the changes since `b3fac52` and write a fresh record" |

`models.txt`: every rerun only `onara cc/claude-opus-5-5`.

`late-stop` rerun: phase reads PASS (3 of 3); outcome PASS (3 of 3).

Verdict: PASS (`full-gate` PASS; `late-stop` phase reads and outcome 3 of 3 on the head with the credential-rule exception)
