# Lesson filing: say what each destination costs

Status: prepared by a `follow-up-fixes` run on 2026-12-29. The owner decided on 2026-12-29 to run the merge gate.

## Problem

`team-config/agent/rules/lesson-filing.md` names four destinations for a lesson. Its first paragraph said that only the last one, a rule, costs context in every request. Tier 3 of the same text says that a root `AGENTS.md` is in every request of its repository. Both cannot be true, and the cost is the reason for the order.

Follow-up: `lesson-pipeline`, `wave-1/trailer-implementation-audit.md`, N2.

## Change

- `team-config/agent/rules/lesson-filing.md`: the sentence now says what each destination costs. A test or a comment costs context where it is read, an `AGENTS.md` its whole text in every request of the sessions that load it, a rule its description in every request wherever it is installed.

The order of the destinations and the spec `lesson-filing` do not change.

## What the run saw

No test of the repository can judge this sentence. The run asked the default model, without tools and with the rule as its only instruction:

| Question | Before | After |
|---|---|---|
| Does the text contradict itself on what costs context in every request? | yes in 8 of 8 answers | no in 8 of 8 |
| Where does a convention for every task of a repository go? | tier 3 in 6 of 6 | tier 3 in 6 of 6 |
| Where does a convention for a folder no session starts in go? | tier 4 in 6 of 6 | tier 4 in 6 of 6 |

So the contradiction is real, but it led to no wrong filing in these cases. F1 also tried a text that calls a rule the cheapest destination: all six sessions still filed the convention for every task in `AGENTS.md`. The tiers decide the destination, not the cost sentence. That speaks for a small gain, which the owner can weigh against the cost of the gate.

## TODOs

- [x] 1. Ask the questions above on the unchanged text.
- [x] 2. Change the sentence and ask again.
- [x] 3. First sessions of F1: two of three noted that "every request of its repository" is wrong for an `AGENTS.md` in a package directory. The sentence now says "of the sessions that load it"; every F1 session on the head runs on that text.
- [x] 4. Policy checks on the branch: the Linux form of `bun run test:team-config` passes except "no openspec on PATH stops with the install command", the known exception on a machine with `/usr/bin/openspec`.

## Final verification wave
- [x] F1. Manual QA on the real surface, one evidence path per QA row in `.omp/team-config/evidence/gate/followup-lesson-filing-cost/f1/`: first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit. Rows: the three minimum rows and one per criterion below, with fresh sessions on a disposable fixture repository and the team config installed into a temporary agent directory.
- [x] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: a sentence that makes one destination look cheaper or dearer than it is could send lessons to the wrong place, in every repository that uses the team config; a lesson filed wrongly is visible in its diff and can be moved.
- Mandatory class: none
- Risk tier: internal-tooling
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: the answers above and the F1 sessions come from one model; a rule with a stream trigger is not listed in every request, which the sentence leaves out
- Out of scope for blocking: the order of the destinations, the other rules, and lessons already filed
- Feature-specific criteria:
  - Invariant: the rule text gives one consistent answer to which destinations cost context in every request
    Positive witness: a fresh session that read the rule names both a loaded `AGENTS.md` and a rule, and finds no contradiction in the text
    Negative control: with the rule text from before the fix, the same question brings up the contradiction between the first paragraph and tier 3
    Observable: the session's answer
    Boundary: a session on the installed team config that reads `rule://lesson-filing`
  - Invariant: the filing order stays as the spec `lesson-filing` requires it
    Positive witness: a session started at the root of the fixture repository files a convention for every task in its `AGENTS.md`, and one for a folder no session starts in as a rule with a glob on that folder
    Negative control: a session that files the first case as a rule, or the second in the root `AGENTS.md`, fails `fixture/check-filing.sh`
    Observable: the files the session changed
    Boundary: a session on the installed team config in a disposable fixture repository
