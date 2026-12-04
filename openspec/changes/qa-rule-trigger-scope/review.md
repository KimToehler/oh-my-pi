# Review

- **Verdict**: REJECT
- **Reviewed digest**: bc01a46ee4e4182facf1f2421218e7dbdca7ce85c24b160f96f27e8771027411
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR7A, PlanRevQaR7B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR7A openai-codex/gpt-6.1-sol; PlanRevQaR7B openai-codex/gpt-6.1-sol
- **Round**: 7
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevQaR7A)

1. {"area": "CHECK 6 — D1/D2 search-path parsing", "defect": "The planned confinement check considers semicolon-separated entries, but execution also expands comma- and whitespace-separated paths. In a fresh session, a supported flattened path list can therefore appear confined to OpenSpec while actually searching .omp. This breaks the search-before-guard requirement and can disclose credentials irreversibly into tool results.", "evidence": "design.md:35,38,50 specify semicolon-entry checks. Consider grep arguments {\"pattern\":\"maestro\",\"path\":\"openspec/specs/app-qa-driver/spec.md .omp\",\"gitignore\":false}, with both targets present: the raw entry starts below openspec/specs/, contains no evidence segment, and is not the .omp ancestor entry D1 recognizes. However, packages/coding-agent/src/tools/grep.ts:678 expands it through path-utils.ts:804-807, whose whitespace recovery searches both targets. The old rules match its maestro pattern and gitignore:false (team-config/agent/rules/ui-automation-credentials.md:4; app-qa-evidence.md:5). The proposed exemptions miss it, contrary to specs/app-qa-driver/spec.md:46-48.", "change": "Inventory the execution parser's supported path representations and conservatively guard any representation whose confinement cannot be established. Cover comma, whitespace, mixed and encoded-array inputs, including a confined-looking flattened list that also names .omp; do not equate raw semicolon entries with execution targets."}
   - Verifier: not triaged: the verifier has not returned
2. {"area": "CHECK 7 — D1 exclusion semantics differ between grep and glob", "defect": "D1 exempts both tools when an evidence exclusion is present, but glob does not apply grep's !glob exclusions. An ordinary glob intended to exclude evidence still walks .omp and lists driver artifacts without loading either rule. This violates the promised evidence-access boundary; disclosing credential-bearing names cannot be undone.", "evidence": "design.md:38 says !**/evidence/** excludes every evidence subtree and exempts grep and glob alike. For glob arguments {\"path\":\".omp;!**/evidence/**\",\"pattern\":\"**/*maestro*\",\"gitignore\":true}, D1's ancestor exemption applies. Yet tools/details/glob.ts:50-56 combines each base with the pattern; tools/path-utils.ts:1198-1222 creates independent walk targets, not exclusions; tools/glob.ts:589-608 passes each target to native glob without the supplied exclusion. The .omp target consequently still includes tracked evidence (the plan itself establishes that at design.md:38). Grep instead explicitly separates and applies exclusions at tools/grep.ts:682-690,862. All code paths are under packages/coding-agent/src/.", "change": "Remove this exemption wherever the arguments can execute as glob, or design a shared exclusion contract that execution actually enforces. Since these rules cannot distinguish identical grep/glob arguments, default to the conservative decision for both. Add a case demonstrating that the proposed exclusion really prevents evidence traversal, not merely that the matcher accepts it."}
   - Verifier: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanRevQaR1A, PlanRevQaR1B; triage VerifQaR1): five findings confirmed blocking (three protected) and fixed in e09c20f550 (glob pattern escaping a confined path; single-file exemption below evidence and commands.json; scan-then-read bound to a private mktemp copy; post-load read F1 row; replay fixture test with hand-written counts).
- Round 2 (PlanRevQaR2A, PlanRevQaR2B; triage VerifQaR2): five findings confirmed blocking (driver output read through grep or glob; glob pattern not inspected; single-file exemption undecidable from raw arguments; F1 captures without tool_execution_end outcomes; no row for a non-QA read of the QA skill) fixed in df5858ad95; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevQaR3A, PlanRevQaR3B; triage VerifQaR3): four findings confirmed blocking (all four protected: grep and glob with identical arguments needing different decisions; shell searches of evidence unguarded; exclusion-only paths searching the root; native driver output outside evidence) fixed in dbceafa394, the last recorded as an accepted residual (the current rule has no guard for it either).
- Round 4 (PlanRevQaR4A, PlanRevQaR4B; triage VerifQaR4): four findings confirmed blocking (read versus path-only glob with identical arguments; multi-entry glob pattern; post-load read exception beyond the scan's domain; missing Build vs. adopt for session parsing) fixed in 163e08841f.
- Round 5 (PlanRevQaR5A, PlanRevQaR5B; triage VerifQaR5): two findings confirmed blocking (null path value bypassing the evidence rule; path-only listing of an f1 folder and ignore-on search of .omp) fixed in c9b275323a.
- Round 6 (PlanRevQaR6A, PlanRevQaR6B; triage VerifQaR6): three findings confirmed blocking (ancestor searches by shell or wildcard path; partial evidence exclusion exempting an ancestor search; VM-lane app-qa-root- holder missing) fixed in 13932d0097.
