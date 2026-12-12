# Review

- **Verdict**: REJECT
- **Reviewed digest**: 8fba3411e36d458ed2b18a12509392f9420d9c32bd63e064678685c2456a454c
- **Depth**: standard
- **Reviewer**: plan-reviewer, S6PlanReview1
- **Verifier**: blocker-verifier, S6Triage1
- **Models**: S6PlanReview1 openai-codex/gpt-6.1-sol, S6Triage1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: S6PlanReview1 unprovable (openai-codex/gpt-6.1-sol vs none), S6Triage1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (S6PlanReview1)

1. **CHECK 2 / CHECK 8 — design.md, Decision 2**
   - Defect: The default baseline stops identifying the original text after integration. After the ordinary merge onto main, running the delivered checker defaults to HEAD itself, so correctly removed text is absent from both sides and check 3 fails. Advancing main can also silently change which boundary bytes are protected. This reversibly breaks the shipped checker's result and the boundary criterion.
   - Evidence: openspec/changes/instruction-audit/design.md:53 defaults to `git merge-base HEAD main`; :57-59 uses that result for boundary equality and Removed-text existence. specs/team-instruction-text/spec.md:44 instead requires equality with the base the change branched from. design.md:13 explicitly anticipates another change updating a boundary rule before either merge.
   - Change: Record an immutable baseline SHA and make the checker consume and report it, comparing it with the record's declared base. Resolve how legitimate mainline boundary changes affect the criterion. Add controls for execution after merge and for main advancing between checks.
   - Verifier: confirmed, blocking true, protected false: Design Decision 2 defaults to `git merge-base HEAD main` and checks Removed text at that revision. Immediately after merging onto main, that revision is HEAD, where correctly removed text is absent, so check 3 fails. The moving baseline also conflicts with spec.md's requirement to preserve the original branch base. The acknowledged concurrent boundary-rule change makes that discrepancy realistic. No immutable baseline or reconciliation policy resolves these delivery defects.
2. **Verification / executability — design.md, Decision 5; task 3.1**
   - Defect: The fresh agent directory does not retain ordinary local OAuth authentication. On a normal installation using local credentials without broker or environment-key authentication, all four model sessions lack their login and cannot establish the behavioural proof. Classifying this as a harness failure and retrying does not repair it; the setup is reversibly unexecutable as specified.
   - Evidence: openspec/changes/instruction-audit/design.md:77 replaces PI_CODING_AGENT_DIR with an empty temporary directory and only installs team config. packages/coding-agent/src/session/auth-broker-config.ts:380-389 documents the default credential store under the selected agentDir. scripts/install-team-config.ts:517-520,619-626 seeds repository files, not the existing credential store.
   - Change: Specify a supported session launch that reads the head's instruction text while preserving the operator's existing authentication, without copying credentials or introducing a proxy. Demonstrate successful startup through that exact launch before relying on its captures.
   - Verifier: confirmed, blocking true, protected true: Decision 5 selects an empty temporary PI_CODING_AGENT_DIR and installs only team config. auth-broker-config.ts:380-389 locates the default local credential store at `<agentDir>/agent.db`; install-team-config.ts:517-520,619-626 seeds repository files, not existing authentication. With ordinary local OAuth and no alternate authentication, the four task 3.1 sessions cannot authenticate. Retrying the same setup cannot establish the required behavioural proof.
3. **CHECK 6 / CHECK 8 — task 2.5, finding G-04**
   - Defect: The command repair hardcodes the default agent directory despite shipping to profiles and explicit agent roots. In those supported installations it executes another installation's script, or a nonexistent path, rather than the skill the session loaded. This reversibly leaves the repaired commands broken or using stale code.
   - Evidence: openspec/changes/instruction-audit/audit/G-small-skills.md:29 prescribes `SKILL_DIR=~/.omp/agent/skills/frontend`; tasks.md:14 applies it exactly. proposal.md:29 and design.md's Migration Plan explicitly include profiles and PI_CODING_AGENT_DIR roots. scripts/install-team-config.ts:724-732 installs into the resolved active directory.
   - Change: Resolve SKILL_DIR from the actual loaded skill location. Cover the default directory, a named profile, and an explicit agent root with command-path controls that distinguish their script copies.
   - Verifier: confirmed, blocking true, protected false: G-04 explicitly prescribes `SKILL_DIR=~/.omp/agent/skills/frontend`, and task 2.5 requires applying that replacement exactly. The Migration Plan supports profiles and explicit agent roots, while install-team-config.ts:724-732 installs into the active resolved directory. A session loading frontend from either supported nondefault location therefore invokes the default installation's scripts, which can be absent or stale. This leaves the command repair incorrect for existing supported consumers.
4. **Build vs. adopt — design.md, Decision 2; task 1.1**
   - Defect: The checker introduces Markdown-format parsing without the required Build vs. adopt subsection. The design specifies escaped table-cell decoding and fence-aware section parsing, but records no repository search, platform result, candidates, or decided adoption/build gap. This violates the schema's explicit value-proof requirement before implementation.
   - Evidence: openspec/changes/instruction-audit/design.md:55-60 specifies the parsing mechanism; its Decisions section contains no Build vs. adopt subsection. openspec/schemas/omp-gated/schema.yaml:259-276 covers introduced published-format mechanisms and requires the four research fields. Existing repository facilities include team-config/agent/skills/review-work/scripts/plan-contract.mjs:6-52 (`scanMarkdown`) and validate-openspec-change.mjs:424-468 (`markdownBlocks`).
   - Change: Add the required subsection for Markdown parsing, starting with those existing facilities and installed dependencies. Record adoption or a concrete uncovered gap, completing later research stages only where the earlier stages do not cover it.
   - Verifier: confirmed, blocking true, protected false: Decision 2 introduces escaped Markdown-cell decoding and fence-aware section parsing, implemented by task 1.1, but the complete Decisions section contains no Build vs. adopt subsection. schema.yaml:259-276 explicitly covers introduced published-format mechanisms and requires Repository, Platform, Candidates and Decision research fields. Existing scanMarkdown and markdownBlocks facilities substantiate the repository-reuse starting point. The omitted required research leaves this material verification mechanism without the schema-required value proof before implementation.

## Residuals

- Reviewer note (not a blocker): Trigger inventory: CHECK 1 is not triggered by ordinary session authentication; CHECK 2 applies to the comparison baseline; CHECK 3's owner/disposition vocabularies use allow-sets; CHECK 4 applies to the five checker predicates and the deliberately partial --ids mode.
- Reviewer note (not a blocker): CHECK 5 applies to checked text subsequently installed for QA; the head/carry policy addresses ordinary verification sequencing. CHECK 6 applies to full/partial checker modes and installation roots; CHECK 7's scope derivation is shared through checker globs; CHECK 8 applies to baseline and path defaults.
- Reviewer note (not a blocker): PROCESS 1 and 3 apply; the requirements are decidable and Decision 4 supplies the shared-cutover rationale. PROCESS 2, 4 and 5 are not triggered. DOMAIN checks are not triggered. The none/product/standard classification fits. No explicit criterion Boundary field is present to resolve; OpenSpec uses the requirement blocks here.
- Reviewer note (not a blocker): Task 2.6's Numbers section is not validated by any of the five checker predicates. Incorrect totals or word counts could pass its Verify command; this is a nonblocking reporting-proof gap rather than a failure of the four specified behaviours.
- Reviewer note (not a blocker): design.md:92,94 points to tasks.md 4.1, but F1 is task 3.1. The intended row remains identifiable. No tests or sessions were run during this review.
