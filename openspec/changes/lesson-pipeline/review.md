# Review

- **Verdict**: REJECT
- **Reviewed digest**: 166b11764f21cc6030cf5c1e93b4707a82b8611c8c1d66fa8cd2f5dad26d78c3
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewLessonPipelineR1
- **Verifier**: blocker-verifier, VerifLessonPipelineR1
- **Models**: PlanReviewLessonPipelineR1 openai-codex/gpt-6.1-sol; VerifLessonPipelineR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewLessonPipelineR1)

#### Finding 1

{
  "area": "CHECK 1 — tasks.md 4.2",
  "defect": "F1 explicitly copies potentially credential-bearing user configuration without specifying its safe handling. With a normal inline provider key, this creates another real-credential holder outside the ordinary-session exemption; destination protection, retention and evidence exclusions are unspecified. Removing the copy is reversible; any resulting credential disclosure is not.",
  "evidence": "openspec/changes/lesson-pipeline/tasks.md:25 requires copying the user's config.yml and models.yml into DIR. packages/coding-agent/src/config/model-registry.ts:3153-3157 explicitly supports pinned bearer credentials in models.yml. scripts/install-team-config.ts:446 creates the destination directory without specifying restrictive permissions. The plan supplies no holder/sink inventory or sentinel control for these copies.",
  "change": "Prefer existing authentication without copying credential-bearing files, selecting only the nonsecret settings QA needs. If credentials must be copied, specify protected destinations, every holder/output/artifact sink, cleanup and the required sentinel scan."
}

- **Verifier result**: confirmed, blocking true, protected true: Task 4.2 explicitly copies the user's config.yml and models.yml into a fresh DIR. model-registry.ts:3153-3157 supports an inline pinned bearer in models.yml; install-team-config.ts:446 creates DIR without an explicit restrictive mode. The plan specifies neither protections nor cleanup for these additional credential holders. A normal inline-key setup therefore reaches a real credential, not merely a local development default.

#### Finding 2

{
  "area": "Correctness — design.md Verification plan / task 1.2",
  "defect": "The proposed budget negative control incorrectly assumes adding 200 characters must exceed the budget for every compliant shipped set. Ordinary shortening can produce a listing of 3,700 characters or less; adding 200 then correctly passes, making the required test reject a valid implementation. This is a reversible verification failure.",
  "evidence": "openspec/changes/lesson-pipeline/design.md:118 defines the control as 'the shipped set plus a synthetic 200-character lesson fails the budget check' and requires it to pass on the head. tasks.md:8 mandates that test. Conversely, specs/lesson-filing/spec.md:50-52 specifies adding the rule to a set already at its budget, not the arbitrary shipped set.",
  "change": "Construct a fixture totaling exactly 3,900 listing characters using the same measurement path, then add the 200-character rule and assert rejection with total and budget diagnostics."
}

- **Verifier result**: confirmed, blocking true, protected false: Design.md's budget negative-control proof explicitly adds 200 listing characters to the shipped set and requires rejection on the head; task 1.2 mandates that test. The requirement permits any total at most 3,900, so a valid 3,700-character shipped set plus 200 remains compliant and cannot correctly be rejected. This contradicts the spec's negative control, which starts with a set already at its budget, and can prevent valid shortening from passing required verification.

#### Finding 3

{
  "area": "CHECK 6 — Verification plan / task 4.2",
  "defect": "The real-session proof never requires either successful folder-AGENTS filing or rule fallback. An implementation retaining the four headings but always choosing comments after the test tier could pass every planned session while breaking two destinations of the fixed filing order. The missing material behaviour proof blocks; the instruction defect would be reversible.",
  "evidence": "openspec/changes/lesson-pipeline/specs/lesson-filing/spec.md:10 requires all four destinations. design.md:98 assigns one session per scenario, whose behavioural cases at specs/lesson-filing/spec.md:12-18 cover only tests and comments. tasks.md:25 adds min-edge but accepts 'a comment or a rule', so it does not force the rule path. Task 2.1 at tasks.md:12 checks heading order, not either omitted branch.",
  "change": "Add fresh-session cases that necessarily select a loaded folder AGENTS.md and, separately, a narrowly scoped rule because the earlier tiers do not fit. Retain the selected destination, written artifacts and successful tool interactions; judge behaviour directly rather than adding a model-behaviour scorer."
}

- **Verifier result**: confirmed, blocking true, protected false: The fixed-order requirement includes successful folder-AGENTS and rule destinations, but its executed real-session scenarios cover only tests and comments (lesson-filing/spec.md:12-18; design.md Verification plan). Task 4.2's additional min-edge row accepts a comment or a rule, and task 2.1 checks headings rather than destination selection. Always choosing comments after the test tier can pass these checks; neither omitted material branch has a required behavioural proof.

#### Finding 4

{
  "area": "Verification — required negative-control diagnostics",
  "defect": "The designated delivered-text and inventory commands suppress the filenames their criteria require. On an ordinary offending file they fail silently, so applying the plan literally cannot satisfy those negative controls. This is reversible.",
  "evidence": "specs/lesson-filing/spec.md:22 requires naming the offending filing-rule file, and :74 requires naming the changed preserved file. specs/gate-workspace-layout/spec.md:18 requires listing the offending shipped file. Their assigned commands at tasks.md:12 and :24 use quiet grep, silent test predicates and git diff --quiet, with no failure-reporting branch.",
  "change": "Keep nonzero failure status, but print the offending file for each failed delivered-text, byte-equality and legacy-location check. Ensure these exact commands produce the scenarios' required diagnostics."
}

- **Verifier result**: confirmed, blocking true, protected false: The negative controls explicitly require offending filenames in lesson-filing/spec.md:22 and :74 and gate-workspace-layout/spec.md:18. Task 2.1's test/order predicates, and task 4.1's git diff --quiet and negated git grep -q, return failure without printing those filenames. Thus ordinary retained lesson-scope, reordered headings, a changed preserved file, or a legacy token violates the required diagnostic contract even though failure status is detected. No assigned check supplies the missing diagnostics.

## Residuals

none
