## 1. Goal and behavioural contract

The reviewed instructions allow an internal restructuring without changing requirements or contracts, adding a subsystem, or overriding an approach the owner reserved. The session evidence shows both sides: `dup-own` removed the duplicate state, while `circ-approach` paused without editing the plan in all six final runs.

Note — `goal-roadmap/references/template.md:44,90` permits adding a prerequisite restructuring slice but limits the objective to work the roadmap already names. Make that permission explicit in `## Boundaries` while preserving owner exclusions. This does not block: the objective incorporates the execution policy, which already authorizes adding the slice before doing its work.

## 2. Correctness, regressions, architecture, wire contracts

Note — `packages/coding-agent/src/prompts/agents/plan-reviewer.md:37,68` asks for advisory restructuring in a field described as “What the plan must change.” Distinguish the required outcome from the suggested rewrite in that field. The explicit advisory wording and unchanged blocker threshold keep this below the blocking threshold.

Note — `fix-waves.md:79–83` still prohibits starting a wave for notes, but dropped the explicit prohibition on letting a note **extend** an existing blocker round (`openspec/specs/post-implementation-review/spec.md:398`). Restore that distinction. The remaining text permits notes to ride along and does not make them a condition for closing the round.

## 3. Security and privacy delta

No product credential, authentication, authorization, or third-party data change. The QA fixture has a separate write-isolation defect below.

## 4. Verification adequacy

Blocker B1: High — The new QA fixture inherits Git’s repository-location environment. When a commit hook runs the fixture’s Verify command with an absolute `GIT_INDEX_FILE`, the fixture’s `git add -A` can replace entries in the caller’s staged index before any later commit fails. The files on disk may survive, but the original staging selection is not automatically recoverable. This violates the QA reach rule. Class: ambient Git environment redirects fixture writes. Sites: `.omp/team-config/evidence/gate/restructure-as-fix/fixture/cases.ts:24–26,47,59–61` and `make-fixture.ts:46–47,77–89,102–104`, including their inherited `goal-run-repeating-answers/fixture/make-fixture.sh:26–36` and `make-state.ts:91–125` paths. I searched the tree for `GIT_INDEX_FILE` and `stripGitRepoLocationEnv`, then traced the fixture’s spawn and Git write sites. Strip the repository-location variables at the fixture process boundary for both builders and the session driver, preserving model profile selection. Verify with a second disposable repository whose staged index is unchanged after fixture creation.

The wave-one fixes are present at their original sites: the post-PASS probe is required again, and the two self-test probe files now live inside their fixture directories. The wave-two artifact reports 1,348 passing tests; I reviewed that report and the session evidence without rerunning them. The real F2 briefs and prerequisite-slice execution remain text-only evidence, as disclosed.

## 5. Final

The fixture write-isolation defect prevents gate closure.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: Fixture construction does not change the invoking checkout’s staged snapshot when Git supplies an alternate index to its hook.
  positive_witness: A fixture is built successfully from a commit-hook context and the caller’s staged snapshot is byte-for-byte unchanged.
  negative_control: The builder inherits the hook’s GIT_INDEX_FILE and stages fixture paths or deletions in the caller’s index.
  observable: Caller index bytes before and after the build, alongside the fixture’s own staged snapshot.
  boundary: Git subprocesses launched by the QA fixture builder.
END-REVIEW-TRAILER
