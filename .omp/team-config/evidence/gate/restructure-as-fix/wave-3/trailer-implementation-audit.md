## 1. Goal and behavioural contract

The instructions make restructuring an ordinary fix, including in older code, without making it a reason to block a merge. The retained sessions distinguish removing duplicate state, fixing a plain defect, and pausing for an API change or an approach the owner reserved.

Note: `team-config/agent/skills/review-work/references/standing-answers.md:13` says every restructuring leaves less state. Moving an existing lock from its callers to the module that owns the state can eliminate a recurring race without reducing the amount of state. Scope that sentence to duplicate-state fixes so it does not discourage otherwise authorized moves. This does not change the stated merge threshold.

## 2. Correctness, regressions, architecture, wire contracts

Note: `team-config/agent/skills/goal-roadmap/references/template.md:68` puts requirement, contract, and subsystem changes inside the *repeating* option, while `team-config/agent/skills/goal-roadmap/SKILL.md:77` sends them to the owner with either option. Move the shared conditions outside the alternatives. The standing guidance and subsystem rule still apply, so this is not a separate blocker.

## 3. Security and privacy delta

Blocker B1: High — The new QA entry points inherit host Git hooks. With an ordinary global `core.hooksPath` and a `post-commit` hook that appends to a shared activity log, running the documented self-test appends synthetic commits to that real log. A temporary checkout and the repository-location environment fix do not stop Git from loading that hook. Deleting the fixture does not undo the external writes. This violates the QA reach rule in `team-config/agent/skills/review-work/references/proof-repair.md:5`. Give all fixture subprocesses, including the RPC child, isolated Git configuration and a fixture-local disabled hooks path.

Class: ambient Git hooks crossing the fixture boundary. Sites: `.omp/team-config/evidence/gate/restructure-as-fix/fixture/cases.ts:24,47,61`, `make-fixture.ts:82,86,91,109`, and `run-session.ts:49` in the same directory. Searching both fixture directories for `GIT_CONFIG_COUNT|core\.hooksPath|gpgsign|"commit"|make-fixture\.sh|make-state\.ts` also found the inherited commit paths in `goal-run-repeating-answers/fixture/make-fixture.sh:28–30` and `make-state.ts:101,121,126`. The current fix closes the outer-index case, not these hook paths. No credential, authentication, or personal-data exposure was established.

## 4. Verification adequacy

I read the frozen plan, all nine F1 reports, the session account, both fixture builders, the driver, and the wave 2 and wave 3 evidence. The index captures show the previous escape and its fix. The regression report records 1,348 passing tests; I did not rerun them. No `repairs.md` is present.

- repair: Run the documented fixture entry points with a disposable global hook and an independent sentinel. Require the fixture commits to succeed without touching the sentinel. The existing index probe does not exercise Git’s hook configuration.
- repair: This dispatch omitted the new restructuring-as-advice sentence from `team-config/agent/skills/review-work/references/phase-2-briefs.md:41`. All five sections and the QA matrix were present, but the dispatch was not verbatim as required by line 11. Use the exact brief for the closing wave.

## 5. Final

The instruction changes largely meet the goal. The QA fixture still has an open path to non-fixture writes.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: Building and committing a disposable QA repository does not run the developer's globally configured commit hooks.
  positive_witness: The fixture creates its expected commits while a sentinel outside the fixture remains unchanged.
  negative_control: A global post-commit hook writes to the sentinel when the fixture commits.
  observable: Fixture commit history and the sentinel's contents before and after each entry point.
  boundary: Git subprocesses of the fixture builders and the RPC session they launch.
END-REVIEW-TRAILER
