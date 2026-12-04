# Review

- **Verdict**: REJECT
- **Reviewed digest**: 91f8337f3d156dcdfae0e1de52b3fd269b19f827d222f8489e778bb8f2aaa23a
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevQaR10A, PlanRevQaR10B
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevQaR10A openai-codex/gpt-6.1-sol; PlanRevQaR10B openai-codex/gpt-6.1-sol
- **Round**: 10
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevQaR10A)

1. {"area": "CHECK 1 / CHECK 6 — D1 shell evidence consumers", "defect": "A non-QA session can run `sed -n '/maestro/p' .omp/team-config/evidence/gate/x/f1/*` before either rule loads. The old bare Maestro condition interrupts this call; none of the proposed conditions does. If an existing log contains a credential on a matching line, it reaches the transcript. That disclosure is irreversible and requires credential rotation.", "evidence": "openspec/changes/qa-rule-trigger-scope/design.md:36-40 restricts command-path matching to marked filenames and enumerated search/listing utilities; `sed` is absent, and the wildcard supplies no marked filename. design.md:43 removes the bare Maestro condition currently at team-config/agent/rules/ui-automation-credentials.md:4. The shipped shell implements sed printing at crates/builtins/src/sed.rs:8985-8986, and packages/coding-agent/src/tools/bash.ts:1467-1471 places command output into the tool result. This explicitly targets an F1 evidence folder, not the accepted unmarked-single-file or whole-worktree residual.", "change": "Cover shell consumers of explicitly targeted driver-output folders and globs independently of the current utility enumeration, while retaining the intended harmless-call exemptions. Add a negative control using this sed command against credential-bearing fixture output."}
   - Verifier: not triaged: the verifier has not returned
2. {"area": "CHECK 1 / CHECK 4 — D3 report-copy admission", "defect": "The new exception does not reject symlinked report sources before copying them. An untrusted repository or evidence producer can supply a report-named `.md` symlink to another protected file, such as a private key. Ordinary copying dereferences it; scanning the resulting regular temporary file loses the scanner's symlink refusal. An unconfigured credential can then pass the limited scan and be read. This newly accesses a different protected file, rather than merely encountering the accepted opaque-token risk in an existing report.", "evidence": "openspec/changes/qa-rule-trigger-scope/design.md:61 and tasks.md:13 prescribe copying the report to mktemp, scanning the copy, then reading it, without source-link admission checks; specs/app-qa-driver/spec.md:72 repeats that sequence. The repository's cp defaults to dereferencing non-recursive source links (crates/builtins/src/cp.rs:1037-1049), and copy_file follows source metadata when dereferencing (cp.rs:2276-2286). In contrast, the scanner deliberately refuses links through lstat and regular-file/directory checks (team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:480-489), returning exit 2 for not-scanned entries at line 556.", "change": "Make report admission and copying fail closed on source symlinks instead of dereferencing them into regular copies. Preserve the scanner's refusal through the copy step, and add a negative control with a report-named symlink to an opaque synthetic credential outside the configured scan values."}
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
