# Review

- **Verdict**: REJECT
- **Reviewed digest**: 39a2d689bbd1b7ba23b6868b13017896e0da7e47204ce0c09caf93372f1b348c
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR5A, PlanRevQaR5B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR5A openai-codex/gpt-6.1-sol; PlanRevQaR5B openai-codex/gpt-6.1-sol
- **Round**: 5
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevQaR5A)

1. {"area": "CHECK 4 — D2 no-path predicate", "defect": "A normal optional-null path bypasses every planned alternative. In a fresh session, grep({pattern:\"maestro\",path:null,gitignore:false}) triggers neither rule, but validation removes path:null and execution searches the repository with ignore rules disabled. Credential-bearing evidence can enter the transcript; that disclosure is irreversible without credential rotation.", "evidence": "design.md:48 requires either a closed path string or a completed object without a path key; null satisfies neither. packages/ai/src/utils/validation.ts:1989-1992,2019-2023 and :829-851 explicitly normalize optional nulls away. packages/coding-agent/src/tools/grep.ts:78 declares path optional; :670-671 defaults its absence to '.'. TTSR checks the raw arguments (packages/coding-agent/src/session/ttsr-coordinator.ts:739-745), and its before-execution hook checks only AST rules (:221-225), so normalization does not rescue these regex rules. This violates specs/app-qa-driver/spec.md:46-48.", "change": "Include null and every supported no-value path representation in D2's default-root decision, accounting for argument normalization. Add must-trigger rows for raw nullable arguments on both grep and glob, including streaming prefixes."}
   - Verifier: not triaged: the verifier has not returned
2. {"area": "CHECK 6 — D1 evidence-entry coverage", "defect": "D1 misses two ordinary evidence access paths: a path-only glob of an evidence directory, and an ignore-enabled search of an ancestor directory. The former violates the new listing guarantee; the latter removes existing protection. For example, grep({pattern:\"maestro\",path:\".omp\",gitignore:true}) previously loaded the credentials rule but now reaches tracked evidence without either rule. Preconditions are a fresh session and existing evidence; content disclosure into its transcript is irreversible, while an unauthorized listing alone already breaks the stated criterion.", "evidence": "design.md:34-36 requires driver-marked paths or an evidence segment, and its general directory alternative additionally requires a pattern key. Thus glob({path:\".omp/team-config/evidence/gate/x/f1\"}) matches none; D2 (:48) also does not apply without gitignore:false. This contradicts specs/app-qa-driver/spec.md:66-68, which explicitly includes glob listings. For ancestor searches, design.md:39 removes the bare maestro condition currently present at team-config/agent/rules/ui-automation-credentials.md:4. The example's '.omp' path contains no evidence segment. packages/coding-agent/src/tools/grep.ts:852-853,908-909 searches hidden files using the requested ignore setting; .gitignore:53-60 explicitly permits gate evidence. specs/app-qa-driver/spec.md:36,75 excludes searches aimed at '.omp/' from the whole-worktree residual.", "change": "Cover path-only directory enumeration and searches whose effective roots contain evidence, including '.omp/' and '.omo/', without requiring a literal evidence segment in the arguments. Preserve the existing ancestor-search protection; add controls for both examples and their safe, evidence-excluding counterparts."}
   - Verifier: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanRevQaR1A, PlanRevQaR1B; triage VerifQaR1): five findings confirmed blocking (three protected) and fixed in e09c20f550 (glob pattern escaping a confined path; single-file exemption below evidence and commands.json; scan-then-read bound to a private mktemp copy; post-load read F1 row; replay fixture test with hand-written counts).
- Round 2 (PlanRevQaR2A, PlanRevQaR2B; triage VerifQaR2): five findings confirmed blocking (driver output read through grep or glob; glob pattern not inspected; single-file exemption undecidable from raw arguments; F1 captures without tool_execution_end outcomes; no row for a non-QA read of the QA skill) fixed in df5858ad95; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevQaR3A, PlanRevQaR3B; triage VerifQaR3): four findings confirmed blocking (all four protected: grep and glob with identical arguments needing different decisions; shell searches of evidence unguarded; exclusion-only paths searching the root; native driver output outside evidence) fixed in dbceafa394, the last recorded as an accepted residual (the current rule has no guard for it either).
- Round 4 (PlanRevQaR4A, PlanRevQaR4B; triage VerifQaR4): four findings confirmed blocking (read versus path-only glob with identical arguments; multi-entry glob pattern; post-load read exception beyond the scan's domain; missing Build vs. adopt for session parsing) fixed in 163e08841f.
