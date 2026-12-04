# Review

- **Verdict**: REJECT
- **Reviewed digest**: 4ca6696c0bb1125982163c0bc082c143b89da92071547f726d8cdfe694edaa61
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR12A2, PlanRevQaR12B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR12A2 openai-codex/gpt-6.1-sol; PlanRevQaR12B openai-codex/gpt-6.1-sol
- **Round**: 12
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevQaR12A2)

1. {"area": "CHECK 1 / CHECK 3 / CHECK 6 — Evidence-path coverage", "defect": "D1 and D2 recognize an exact `evidence` segment but omit `*-evidence` folders. In a fresh session, `grep({pattern:\"maestro\",path:\"docs/qa-evidence/run\",gitignore:true})` currently loads the credentials rule; under the proposed predicates it loads neither rule and can return a credential-bearing log line. This is a direct search of an evidence folder, not the accepted ancestor-search or unmarked single-file residual. Disclosure into the transcript is irreversible and requires credential rotation.", "evidence": "team-config/agent/skills/app-qa-drivers/SKILL.md:14 and team-config/agent/rules/app-qa-evidence.md:14 explicitly recognize `**/*-evidence/**`; team-config/agent/rules/ui-automation-credentials.md:4 currently matches the example's `maestro` pattern. openspec/changes/qa-rule-trigger-scope/design.md:36-40 restrict the replacement evidence-search alternatives to an `evidence` segment or the enumerated hidden ancestors; design.md:52 similarly narrows evidence-folder mkdir detection. This contradicts the direct-evidence-search protection in specs/app-qa-driver/spec.md:36,75.", "change": "Include the already-supported `*-evidence` folder class throughout the evidence-path predicates, including reads, searches, listings and mkdir. Add corresponding trigger controls for tool and shell searches, and retain a fresh-session sentinel case proving that such a search is interrupted before execution."}
   - Verifier: not triaged: the verifier has not returned

### Scope B (PlanRevQaR12B)

2. {"area": "Executability — task 4.1", "defect": "The mandatory replay test cannot pass with the specified unconditional raw-argument-prefix matching. An ordinary write whose path contains “maestro” and whose content does not must both count and not count as an old-rule load. This blocks the task's Verify command; the defect is reversible.", "evidence": "tasks.md:23 requires matching “every prefix of its serialized arguments” for a tool call, while requiring a write-path-only Maestro fixture to produce “zero old-rule loads”. The existing credentials rule matches bare maestro under scope tool (team-config/agent/rules/ui-automation-credentials.md:4,11), so those raw prefixes necessarily match. Completed write projections instead use content (packages/coding-agent/src/tools/write.ts:424-425); live matching selects entries/digest before raw fallback (packages/coding-agent/src/session/ttsr-coordinator.ts:722-747). design.md:72 repeats the unconditional prefix pass.", "change": "Specify prefix replay using the live inspector's entries/digest/raw-fallback decision, rather than always additionally matching raw arguments. Define the hooked-write fixture's argument ordering and partial-argument behaviour, and align its expected count with that policy. Update both design D5 and task 4.1."}
   - Verifier: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanRevQaR1A, PlanRevQaR1B; triage VerifQaR1): five findings confirmed blocking (three protected) and fixed in e09c20f550 (glob pattern escaping a confined path; single-file exemption below evidence and commands.json; scan-then-read bound to a private mktemp copy; post-load read F1 row; replay fixture test with hand-written counts).
- Round 2 (PlanRevQaR2A, PlanRevQaR2B; triage VerifQaR2): five findings confirmed blocking (driver output read through grep or glob; glob pattern not inspected; single-file exemption undecidable from raw arguments; F1 captures without tool_execution_end outcomes; no row for a non-QA read of the QA skill) fixed in df5858ad95; budget spent, the user answered the exhaustion ask with Fix (2026-12-04) and approved further rounds.
- Round 3 (PlanRevQaR3A, PlanRevQaR3B; triage VerifQaR3): four findings confirmed blocking (all four protected: grep and glob with identical arguments needing different decisions; shell searches of evidence unguarded; exclusion-only paths searching the root; native driver output outside evidence) fixed in dbceafa394, the last recorded as an accepted residual (the current rule has no guard for it either).
- Round 4 (PlanRevQaR4A, PlanRevQaR4B; triage VerifQaR4): four findings confirmed blocking (read versus path-only glob with identical arguments; multi-entry glob pattern; post-load read exception beyond the scan's domain; missing Build vs. adopt for session parsing) fixed in 163e08841f.
- Round 5 (PlanRevQaR5A, PlanRevQaR5B; triage VerifQaR5): two findings confirmed blocking (null path value bypassing the evidence rule; path-only listing of an f1 folder and ignore-on search of .omp) fixed in c9b275323a.
- Round 6 (PlanRevQaR6A, PlanRevQaR6B; triage VerifQaR6): three findings confirmed blocking (ancestor searches by shell or wildcard path; partial evidence exclusion exempting an ancestor search; VM-lane app-qa-root- holder missing) fixed in 13932d0097.
- Round 7 (PlanRevQaR7A, PlanRevQaR7B; triage VerifQaR7): two findings confirmed blocking (comma- and whitespace-flattened path lists; glob not applying exclusion entries) fixed in 9bb3afee3d.
- Round 8 (PlanRevQaR8A, PlanRevQaR8B; triage VerifQaR8): four findings confirmed blocking (shell listing of f1 folders; replay matching raw arguments instead of the live projection; F1 rows not judging -p and later searches; no over-threshold replay fixtures) fixed in 652e678794.
- Round 9 (PlanRevQaR9A, PlanRevQaR9B; triage VerifQaR9): four findings confirmed blocking (find, ast_grep and ast_edit outside the scope; eval MCP browser methods dropped; .md search exemption covering f1 captures; F1 judging errored searches as refused) fixed in 3511e4a886.
- Round 10 (PlanRevQaR10A, PlanRevQaR10B; triage VerifQaR10): two findings confirmed blocking (shell consumers of f1 folders outside the utility lists; report copies dereferencing symlinks) fixed in 1a5f45f214.
- Round 11 (PlanRevQaR11A, PlanRevQaR11B; triage VerifQaR11): three findings confirmed blocking (JSON-encoded path lists; brace inside a string completing the evidence-rule object; contradictory noqa-evidence-search ordering) fixed in d010110737.
- Round 12: the first Scope A reviewer (PlanRevQaR12A) failed on a provider overload before reviewing; PlanRevQaR12A2 reran the same brief on the same digest.
