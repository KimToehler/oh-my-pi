# Review

- **Verdict**: REJECT
- **Reviewed digest**: 787be8ba4dd80909e0ee9e9b169016ea4f1167209b438129e381df40f4eed095
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR17A, PlanRevQaR17B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR17A openai-codex/gpt-6.1-sol; PlanRevQaR17B openai-codex/gpt-6.1-sol
- **Round**: 17
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanRevQaR17A)

1. {"area": "Build vs. adopt — streaming JSON prefix parsing", "defect": "The Platform entry rejects platform facilities without the documentation URL required by the schema. This breaks the expressly required adoption record; it is a reversible planning defect, not an observed credential disclosure.", "evidence": "openspec/changes/qa-rule-trigger-scope/design.md:84 asserts that Bun.JSONL.parseChunk and JSON.parse cannot provide partial arguments but supplies no documentation URL. openspec/schemas/omp-gated/schema.yaml:217 requires a documentation URL, a documented unsuccessful search, or 'not searched, covered above'.", "change": "Since the Repository entry already covers the mechanism, stop there and mark Platform 'not searched, covered above'; alternatively retain the platform comparison with the required documentation URL."}
   - Verifier: confirmed, not blocking (VerifQaR17): The streaming-prefix Platform entry in design.md:84 rejects two facilities without a documentation URL or a documented unsuccessful search. schema.yaml:217 requires one of those records or 'not searched, covered above'. This is a concrete adoption-record defect, but the decision already adopts the repository's live parser; the missing citation does not establish a material behaviour, value-proof or protected-asset failure.

### Scope B (PlanRevQaR17B)

2. {"area": "Quality and verification — task 4.1", "defect": "The missing-old-alternative fixture cannot reach the per-call check it must prove. During the planned test run, removing condition 1 must terminate the replay before session files are read, yet the same fixture must identify and print an unguarded old match from a session. A conforming implementation cannot satisfy both assertions; task completion is blocked unless the test or the protection is weakened. The damage is reversible, but prevents executing the plan faithfully.", "evidence": "openspec/changes/qa-rule-trigger-scope/tasks.md:23 requires checking preserved old condition strings and exiting 1 'before reading sessions', then requires a fixture whose new credentials rule 'lacks condition 1' to be 'printed as an unguarded old match'. design.md:72 likewise requires the preservation check before reading any session and identifies per-call losses by session file and call index.", "change": "Separate the structural-preservation rejection test from per-call counting tests. Assert that missing condition 1 fails before any session is read; remove the incompatible per-call expectation, or test the counting component independently without bypassing the production preservation guard."}
   - Verifier: confirmed, blocking (VerifQaR17): tasks.md:23 requires rejecting a new rule missing any preserved old condition before reading sessions, but also requires a fixture missing condition 1 to print a session-specific unguarded old match. design.md:72 confirms the unconditional pre-session guard. These delivery requirements contradict each other: the guarded production replay cannot extract the call it must print. The named test runs under task 4.1 but detecting that contradiction cannot resolve it; faithful task completion and the planned replay verification are blocked.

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
- Round 12 (PlanRevQaR12A2, PlanRevQaR12B; triage VerifQaR12): two findings confirmed blocking (-evidence folders outside the evidence predicates; replay matching raw prefixes of hooked tools) fixed in 37234be47f.
- Round 13 (PlanRevQaR13A, PlanRevQaR13B; triage VerifQaR13): four findings confirmed blocking (github and gitlab readers outside the scope; replay ignoring the raw fallback of hooked tools; restart not refreshing injected rules; no proof of a confined search after the evidence rule loaded) fixed in 700ab45a65.
- Round 14 (PlanRevQaR14A, PlanRevQaR14B; triage VerifQaR14): three findings confirmed blocking (validator-coerced or repaired arguments escaping anchored conditions; no adoption record for streaming JSON parsing; noqa-change and noqa-session without task-completion checks) fixed in 69888ee033: the credentials rule now keeps every old alternative except the self-trigger, unanchored, and the replay must find no unguarded old match.
- Round 15 (PlanRevQaR15A, PlanRevQaR15B; triage VerifQaR15): two findings confirmed blocking (an encoded empty path list escaping the evidence rule; replay not covering throttled stale parses with raw fallback) fixed in c069521f79.
- Round 16 (PlanRevQaR16A, PlanRevQaR16B; triage VerifQaR16): three replay findings confirmed blocking (argument excerpts reaching the centralized log; persistence-truncated arguments; edit-mode dependent projection) fixed in 707b79c796.
