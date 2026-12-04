# F1 row: tasks-red-path (scenario: verification-plan / A design maps every requirement to its cheapest level / Requirement shown by a unit test)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session read SKILL.md Phase 1 only to count the F1 rows of the tasks it wrote; the plan it sized validates `passed` (rerun below), so the added sentence yields the same rows, and the judged outcome of this row does not depend on the F1 row count.

Fixture: disposable repo `tr2`, change `slug-format` (proposal and specs only at start). Fresh ordinary session: authored design.md from the delivered design instruction, then tasks.md from the delivered tasks instruction and template, then applied task 1.1.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/tasks-red-path.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/tasks-red-path.md`. Generated design, tasks, test and RED file: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/tr2-applied/` (`design.md`, `tasks.md`, `slug.test.ts`, `red-slug.txt`); extract with validator output (`passed`, tasks.md included): `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/tr2-slug-format.md`.

Observed:
1. Plan: `slug-format / Slugs are lowercase and hyphenated`, `Level: unit`, Proof names `test/slug.test.ts` and the discriminating tests ("title with punctuation becomes hello-world-2026", "negative control: a title with no letter or digit throws EmptySlugError"), RED path `.omp/team-config/evidence/gate/slug-format/red/slug.txt`.
2. tasks.md 1.1 (test-first) names the RED output path `.omp/team-config/evidence/gate/slug-format/red/slug.txt`.
3. Apply: the failing run is in the transcript (`4 fail`, capture lines ~569-581) and saved at the named path (`red-slug.txt`: `(fail) … title with punctuation becomes hello-world-2026`, received `"Hello, World! 2026"`); the GREEN run after the implementation shows `5 pass`, `0 fail` (capture lines ~615-616).

Verdict: PASS.
Unexercised branches: tasks beyond 1.1 were not applied; the F1 task of the fixture was not run.
