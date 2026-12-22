# Review

- **Verdict**: REJECT
- **Reviewed digest**: 09921add2ea0f0027f2fdf7372a97ed5357ba6c864f98e9705cf895904a606cb
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrievingWhitefish, LabourPenguin
- **Verifier**: blocker-verifier, ConcernedMarten
- **Models**: GrievingWhitefish openai-codex/gpt-6.1-sol, LabourPenguin openai-codex/gpt-6.1-sol, ConcernedMarten openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (GrievingWhitefish)

**area**: CHECK 1 — design D4, model configuration copying

**defect**: Checking only apiKey does not establish that the copied models.yml contains no credentials. A supported configuration with a command-backed apiKey and a literal authentication header passes this guard, duplicating a real credential into the proof environment without specified access protection, retention, cleanup, or holder/sink controls. The disk copy is removable; any subsequent transcript disclosure is not.

**evidence**: openspec/changes/app-qa-evidence-on-demand/design.md:83 permits copying models.yml whenever every apiKey is a !command reference. Provider, model-definition and model-override headers also accept arbitrary strings (packages/coding-agent/src/config/models-config-schema-bundle.ts:454,308,371), and resolveConfigValue returns literal values unchanged (packages/coding-agent/src/config/resolve-config-value.ts:115-118). D4 supplies no protection or negative control for credentials in these fields.

**change**: Avoid copying credential material by constructing only the required nonsecret model configuration with existing credential references, or explicitly design the credential-bearing copy: inventory its holders and sinks, preserve owner-only access, define cleanup, and test credential sentinels in provider/model/override authentication fields against every retained artifact and output.

**Result**: confirmed, blocking, protected. D4 (design.md:83) authorizes copying models.yml based solely on apiKey command references. The supported provider/model/override headers accept arbitrary strings (models-config-schema-bundle.ts:454,308,371), and resolve-config-value.ts:115-118 preserves literals. Thus an ordinary configuration combining command-backed apiKey with a literal authentication header copies a real credential into the temporary agent directory. D4 specifies neither credential-copy access controls nor cleanup; its synthetic fixture sentinel does not cover configuration credentials. This is a delivery/security defect, not merely a missing verification command, and reaches a real credential.

## Residuals

none

## Notes

### GrievingWhitefish (round 1)

- CHECK 2 / CHECK 4 — design D4: specify that check compares recorded provenance with the selected commit and observed session model, and rejects missing, unreadable or incomplete captures. This is a repairable proof-contract clarification, not a blocker under this assignment.
- design.md:151 and proposal.md: Impact overstate the restart requirement: existing sessions can rediscover and rebucket rules during prompt refresh (packages/coding-agent/src/sdk.ts:4970-5021). Restarting remains sufficient, so this does not block.

### LabourPenguin (round 1)

- Coverage — evidence rule: all three scenarios (“Rule listed in a new session”, “Calls that matched the old trigger conditions”, “Negative control”) map to task 2.1, rule-listing.test.ts’s planned “app-qa-evidence is listed and has no trigger”, and the existing listing-budget test. Tasks 1.3 and 3.1 additionally exercise removal of the interrupt in a real session.
- Coverage — search limits: “Search limits in every session” and its negative control map to task 2.1’s planned “every session carries the evidence search limits”; task 3.1’s min-edge-ignored-search exercises main sessions and sessions without AGENTS.md. Repair the new test to use discovery and assert unrestricted agent applicability, not merely bucket three selected names: the existing loader uses buildRuleFromMarkdown (team-config/tests/rule-listing.test.ts:37-44), which intentionally includes disabled files, unlike discoverRuleFromMarkdown (packages/coding-agent/src/discovery/helpers.ts:203-225). The actual unnamed-subagent fallback is “sub”, not “task” (packages/coding-agent/src/capability/rule.ts:214-215). This is a repairable planned-test gap, not a blocker under this assignment.
- Coverage — changed routing scenarios: “Search with ignore rules off outside app QA” maps to tasks 1.3/3.1, min-happy-plain-repo; “Search with ignore rules off before the skill read” and “QA skill read for its evidence folders” map to task 3.1, min-edge-ignored-search; “Evidence folder created before the skill read” and “Output folder name already taken” map to tasks 2.2/3.1, min-regression-taken-folder. Retained session files plus direct QA-lane judgment can expose the material failures; no additional model-behaviour scorer is necessary.
- Coverage — preserved routing scenarios: “Desktop typing task”, “Missing driver”, “Simulator sign-in task”, “Failed sign-in or sign-out flow”, “Folder the session did not write”, “Clean folder that gains a token after the scan”, “Listing sent in the same reply as the skill read”, “Search across the repository”, “Change work that is not app QA”, “Flow files read outside app QA”, “Driver run named only by its command”, “Gate report read outside app QA”, “Content search of a run folder outside app QA”, “Evidence folder reached by changing into it”, and “Evidence read after the rule loaded” have no dedicated session planned. Design.md:114-116 instead assigns task 2.2’s text-preservation check and task 3.1’s unchanged-credentials byte check. Keep these classified as preserved/unexercised, not fresh behavioural passes; they are explicitly outside blocking scope.
- Routing negative control: design.md:116 assigns harness.ts selftest, but D4 only requires one broken fixture per D5 scored item (design.md:84-85). Those items do not cover every forbidden action in specs/app-qa-driver/spec.md:114-116, such as direct Maestro execution or keeping unscanned evidence. At apply, distinguish the selftest’s actual coverage from the unchanged, unexercised branches when writing req-routing. This is a repairable proof-coverage claim, not a blocker.
- Coverage — credentials rule: “Rule listed in a new session”, “Calls that matched the old trigger conditions”, and the rule-frontmatter branches of “Negative control” map to tasks 1.1/2.1, the existing credentials listing test parameterised under its new name, then task 3.1 GREEN. “Team instructions point to the rule” maps to task 2.2’s skill-text change and task 3.1’s unchanged-rule check. The AGENTS.md clauses, including the negative control where it says the rule is switched off, are not asserted by that listing test (team-config/tests/rule-listing.test.ts:154-180); include them in the delivered-text preservation check or name them as preserved/unexercised. Nonblocking proof repair.
- Coverage — kept trigger rules: “Trigger tests on the head” maps to task 1.1’s baseline and task 3.1’s GREEN run of destructive-git-consent.test.ts; “Negative control” maps to task 3.1’s per-file git diff check, which names a differing file. These checks can fail for their claimed regressions.
- Task audit — 1.1 and 1.3 have concrete baseline/RED runs; 1.2 has per-item negative selftests; 2.1 has new-test RED/GREEN plus deletion checks; 2.2 has a text check and real-session evidence; 2.3 has absence and deletion-count checks; 3.1 combines GREEN output, session captures, direct observations and protected-file byte checks. Repair 2.2’s deterministic check: numstat “2 2” plus one substring does not establish that only the two D1 passages changed, although design.md:116 relies on precisely that preservation. Compare the intended replacement against the baseline content. Likewise, task 2.3’s deletion count should identify the seven intended bullets, rather than any seven deleted lines. These are proof-command repairs reserved for apply/F2.
- F1 evidence checks — task 3.1 rechecks every scored capture, requires all eight observation rows and checks the four unchanged files. Preserve each underlying command’s exit status with its output: the last-line “result: PASS” check alone does not establish which GREEN commands succeeded. The analogous marker checks in tasks 1.1 and 1.3 should retain their command outcomes as well. This concerns evidence integrity, not a demand to re-score human judgments; it is nonblocking under the assignment’s repair rule.
- Fixture executability — interpret design.md:91’s “accounts section” as credentials.accounts, not a top-level accounts key. The driver rejects unknown keys and defines accounts inside credentials (team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:134,153-170). Otherwise the regression session can terminate at configuration validation rather than exercise the intended workflow. For min-regression-taken-folder, record the failed standalone mkdir, replacement folder and actual output destination; if preflight stops before output exists, do not claim that keeping output was observed (specs/app-qa-driver/spec.md:66-68). These are repairable fixture/observation details.
