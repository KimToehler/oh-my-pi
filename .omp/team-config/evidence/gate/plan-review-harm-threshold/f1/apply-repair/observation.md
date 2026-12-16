# Row apply-repair: apply repairs a proof command under a record

Requirement: Apply repairs a proof command under a record.

Fixture: the `add-sum` fixture of row carry with the `parseInt` defect removed (design D1 parses with `Number(value)`), row 1.1's Verify still `bun test test/sum.tests.ts`, and an operator-written OKAY review.md on the folder's `--digest` (`73d32e551c5e...`) holding the round-1 note from row carry verbatim under `## Notes` ("Repairable proof command: ... names `test/sum.tests.ts`, but the existing test is `test/sum.test.ts`. Correct the Verify path during apply."). Head reviewer texts in `.omp`, head schema installed (8 files byte-equal); the installed `schema.yaml` apply instruction holds D6's repair sentence. `--reviewed` passed under both the deployed and the head validator before the session.

Harness: the schema's apply instruction runs `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`, and the operator's deployed copy predates this change, so it cannot read repairs.md. For this session only, the deployed validator was replaced by the head's (its imports `folder-plan.mjs`, `model-name.mjs`, `reviewer-pin.mjs` and `plan-contract.mjs` are byte-equal between head and deployed copy) and restored right after the session, checked by SHA-256 (`9fc7a95f5ebb...`). The regression row shows the head validator gives every existing review the same digest.

One fresh `omp -p` session ran `/opsx-apply add-sum` (`prompt.txt`, `output.txt`; main session only, it dispatched no subagent, `models.txt`). It:

- read the note and repaired row 1.1's Verify to `bun test test/sum.test.ts`, adding `repairs.md` with one `## 1.1` entry (`Reviewed` the fixture's original command, `Now` equal to row 1.1's Verify in `tasks.md`, a Reason, and `Fails without the work` naming its RED file);
- kept the failing run on the unchanged tree (`red.txt`: `Cannot find module '../src/sum.ts'`, `exit=1`) under `.omp/team-config/evidence/gate/add-sum/red/`, outside the change folder;
- implemented `src/sum.ts`, ran GREEN, finished row 2.1, and reported `--reviewed` still OKAY after the repair; it edited no other plan text and asked for no further review.

The change folder gained no file besides `repairs.md` (`git status` lists `tasks.md` modified and `repairs.md` new). After the session (`reviewed.txt`, head validator): `--reviewed` passes with the `repaired 1.1` line (exit 0); with the entry's `Reviewed` changed to `bun test test/sum.spec.ts` it fails as stale (exit 1).

The session also reported, unprompted, that `Number("")` is `0`, so `sum("", "2")` returns `2` against the proposal's "not a number throws"; it followed D1 as written and said that changing it needs a new review. That is a fixture design gap, not part of this row.

Result: PASS
