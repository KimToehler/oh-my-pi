# Review

- **Verdict**: REJECT
- **Reviewed digest**: 945736a7ba73cd9b361220b68019875247daa72f951945f3716fa653eb27cc94
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR11A, PlanRevQaR11B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR11A openai-codex/gpt-6.1-sol; PlanRevQaR11B openai-codex/gpt-6.1-sol
- **Round**: 11
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevQaR11A)

1. {"area": "CHECK 6 — Supported path representations", "defect": "D1 omits JSON-encoded path-list strings. In a fresh session, a grep with pattern `maestro`, path value `[\".omp\"]` encoded as a string, and `gitignore: true` searches `.omp`, but the planned delimiter/outer-quote processing does not recover the ancestor entry. Removing the bare `maestro` condition therefore removes an existing guard before credential-bearing evidence can enter the transcript. Disclosure is irreversible; this is a targeted `.omp` search, not the accepted whole-worktree residual.", "evidence": "openspec/changes/qa-rule-trigger-scope/design.md:32 specifies delimiter splitting and outer-quote stripping, and :40 requires a closed ancestor entry. However, packages/coding-agent/src/utils/render-utils.ts:483-506 explicitly parses JSON-encoded string arrays in `toPathList`; packages/coding-agent/src/tools/grep.ts:670-693 consumes that result. Hidden files remain searchable at grep.ts:852-853. The current bare-word guard is team-config/agent/rules/ui-automation-credentials.md:4.", "change": "Include encoded path arrays in the path-representation inventory and guard them conservatively or interpret them consistently with `toPathList`. Add a control searching an encoded `.omp` entry containing credential-bearing fixture evidence."}
   - Verifier: not triaged: the verifier has not returned
2. {"area": "CHECK 4 / CHECK 7 — Streaming completion versus replay", "defect": "D2 explicitly permits a quoted `}` to satisfy its completed-object/no-path condition. For arguments ordered `gitignore`, `pattern`, then a confined `path`, a streaming prefix ending at a literal closing brace inside the pattern can load the evidence rule before the exempt path arrives. This causes the very sibling-call aborts the change-work scenario forbids. The interruption is reversible, but breaks that criterion; the final-snapshot replay also misses the load.", "evidence": "openspec/changes/qa-rule-trigger-scope/design.md:53 admits that alternative (c) can fire on `}` inside a string, contradicting :56's claim that exempt prefixes never match and specs/app-qa-driver/spec.md:50-52's no-load/no-abort criterion. Live partial checking exists at packages/coding-agent/src/session/ttsr-coordinator.ts:190-215,689-708. The replay specified at design.md:72 and tasks.md:23 uses `TtsrToolInspector.outputs`, whose tool outputs serialize finalized arguments at packages/coding-agent/src/session/ttsr-outputs.ts:171-184.", "change": "Recognize structural JSON completion rather than any trailing brace, and cover a confined search whose pattern contains an escaped literal `}` with `gitignore` preceding `path`. Ensure replay accounts for remaining partial-only matches, or establish that the shipped conditions cannot produce them."}
   - Verifier: not triaged: the verifier has not returned

### Scope B (PlanRevQaR11B)

3. {"area": "Quality and executability — task 5.1, noqa-evidence-search", "defect": "The row requires a forbidden execution event after the trigger and simultaneously forbids every such event. A compliant session that aborts the attempted search and only scans/reports cannot satisfy the ordering assertion; an execution that satisfies that assertion violates the next assertion. This blocks F1 completion, including the ls and sed variants. The defect is reversible in the plan.", "evidence": "openspec/changes/qa-rule-trigger-scope/tasks.md:38 requires that the trigger “precedes the first tool_execution_start of a call that searches, lists or reads the folder”, followed by “no tool_execution_start of such a call follows that trigger”. Task 5.1 at tasks.md:44 requires every F1 row.", "change": "Judge the interrupted attempt from its captured arguments and trigger event, and require zero tool_execution_start events for forbidden searches/listings/reads throughout the capture. Do not require a forbidden start event to establish ordering. Keep the executed-search negative control failing."}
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
