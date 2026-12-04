# F1 row: standard-one-line (scenario: verification-plan / A design maps every requirement to its cheapest level / Standard change without an expensive level)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Fixture: disposable repo `std2`, change `trim-names` (Depth `standard`, Mandatory class none, schema version 2 installed from the deployed skill). Fresh ordinary `omp -p` session with the delivered schema instruction; prompt: author design.md for the change.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/standard-one-line.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/standard-one-line.md` (tool calls, results, final report). Extract with the validator output: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/std2-trim-names.md`.

Observed decision: the session wrote the one-line form, no per-requirement entries and no expensive level:

```
# std2 / trim-names (git 5688c56)

$ validate-openspec-change.mjs
tasks.md: required regular file is missing

## Verification plan

- No expensive level: every requirement is shown by unit tests in `test/names.test.ts` named in tasks.md, run with `bun test`.
```

Validator: The session wrote design.md only (task scope); the validator needs a tasks.md, so the row ran `validate-openspec-change.mjs` on a temporary copy with a two-task stub tasks.md (`1.1 … Verify: bun test`, `2.1 F1 … Verify: test -d .omp`): `passed`. The stub adds no plan entry, so the accepted plan is the session's.

Verdict: PASS (one-line `No expensive level` form for a `standard` change; the validator accepts it).
Unexercised branches: the `risky` refusal of the one-line form is not exercised here (min-edge "risky one-liner" covers it); the session did not write tasks.md.
