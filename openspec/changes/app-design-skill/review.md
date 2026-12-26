# Review

- **Verdict**: REJECT
- **Reviewed digest**: 7e201fceddd314cdaa35f01831e93a73de25e0efa6bbb657acd6c23591d9850d
- **Depth**: standard
- **Reviewer**: plan-reviewer, AdsPlanR1
- **Verifier**: blocker-verifier, AdsTriage1
- **Models**: AdsPlanR1 openai-codex/gpt-6.1-sol, AdsTriage1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (AdsPlanR1)

#### Blocker 1

- **area**: CHECK 2 / CHECK 8 — Current-run provenance
  - **defect**: D9 selects session evidence by project cwd but does not bind it to the approved action or define selection among matching sessions and metadata events. Ordinary refinement reuses a project, so its earlier settings remain eligible evidence. Reporting those can falsely confirm the approved model or miss an unequal comparison. This breaks the new reporting contract; correcting the report is reversible, but cannot undo the owner's intervening choice.
  - **evidence**: openspec/changes/app-design-skill/design.md:101 identifies the log through cwd alone. specs/persona-workshop/spec.md:12 requires refinement in the same project, and :42 requires reporting the run's observed settings. The existing adapter explicitly starts refinements in that project (team-config/agent/skills/persona-workshop/references/design-tool-adapters.md:56). SessionManager permits distinct timestamp/id-named session files for the same cwd (packages/coding-agent/src/session/session-manager.ts:5759-5771); metadata events also accumulate within a session (:4948-4957, :5031-5043).
  - **change**: Define how the action is associated with its session file and relevant metadata interval, including reused sessions and tool-started follow-up runs. Ambiguous evidence must be reported as undecidable. Add a session fixture containing older matching-cwd evidence with different settings, and exercise a named-model refinement.
  - **Verifier**: confirmed, blocking true, protected false: D9 (design.md:101) selects logs by project cwd without associating a session or metadata interval with the approved action. Refinement reuses that project (specs/persona-workshop/spec.md:12; design-tool-adapters.md:56), while session-manager.ts:5759-5771 permits multiple session files per cwd and :4948-4957,5031-5043 records successive settings changes. A normal refinement with different approved settings therefore leaves earlier settings eligible for reporting, violating the current-run reporting contract at specs/persona-workshop/spec.md:42. The planned comparison fixtures do not exercise stale matching-project evidence or named-model refinement. This is a material provenance/design gap, not merely a defective proof command, and neither gate exclusion covers it.

#### Blocker 2

- **area**: Verification — Material workflow gates are not exercised
  - **defect**: The planned sessions can pass while the skill omits two required gates: writing rules automatically before further pages, and reviewing finished pages against the rules, base system and one another before requesting release. The rules prompt explicitly requests the artifact instead of testing automatic enforcement; the release expectations test only missing functionality and changed undo behaviour. Normal continuation can therefore generate pages before rules exist or release inconsistent pages with every planned expectation satisfied. The damage is reversible through redesign, but defeats the process's stated value.
  - **evidence**: specs/app-design/spec.md:92 requires rules before remaining pages; design.md:159 instead prompts 'write down the rules' and expects only file contents. specs/app-design/spec.md:111 requires the broader pre-release checks; design.md:89 describes their distinct purposes, but :160 expects only the timer, undo, source non-modification and record fields. The corresponding proofs at design.md:137-144 and tasks.md:20 add no session that exposes these omitted behaviours.
  - **change**: Extend real-session coverage with an owner choosing a direction and asking to continue without requesting DESIGN.md; observe that rules precede any further-page run. Extend release coverage with planted rule/base-system violations and a cross-page contradiction, requiring their discovery before the release request. Retain the deciding interactions and artifacts; do not introduce a model-output scoring script.
  - **Verifier**: confirmed, blocking true, protected false: The rules session explicitly asks to write rules (design.md:159); it never asks to continue designing pages without that request, so it cannot establish automatic rules-before-pages enforcement required by specs/app-design/spec.md:92-96. The release fixture and expectations (design.md:160) exercise missing functionality and changed undo duration, but contain no planted rule/base-system violations or cross-page contradiction to establish the other pre-release checks required at specs/app-design/spec.md:111 and explained by D7. Tasks 1.2 and 3.1 execute the table and mechanical checks, not additional coverage of those behaviours. Thus ordinary continuation or release can omit these material process gates with every planned expectation satisfied. This is missing behavioural proof, not aesthetic quality judgement excluded by gate.md.

## Residuals

none

## Notes

### AdsPlanR1 (round 1)

- Correct design.md:7: the recorded upstream mobile-design commit is fac8ab400594e278c1580e8e8e8c7deece1f161a, not 1e9fa400f1 (team-config/README.md:556-558). This does not block because that skill remains unchanged.
- Repairable proof-command issue: tasks.md:7 uses obligations.test.ts to verify installation and native-addon copying, but that test does not exercise the addon. Add a targeted load check during apply. Likewise, keep NODE_ENV unset for the final suite as team-config/maintenance-policy.md requires.
- CHECK 2 / CHECK 5 also apply to release identity: extend the release observation to establish that its commit or checksums identify the actual approved files, including ordinary uncommitted/generated outputs. Checking only that a record contains a commit or checksums does not establish that correspondence.
- CHECK 1: the new attribution boundary has holders in approvals, run settings, project metadata, session metadata, generated artifacts and neutral copies, and sinks in replies and displayed designs. Neutral projects/copies and compare-show address session disclosure; visibility inside the design tool is explicitly residual. Existing provider authentication alone does not trigger a credential inventory.
- CHECK 3 introduces no new input deny-list; agent admission uses the existing positive listing rule. CHECK 4 applies to stock-take, approval, choice, completion and release decisions; missing owner answers stop progress, and missing logs are visibly unproven. CHECK 6 covers new/redesign/small work, create/refine, and named/unnamed models; the shared adapter remains the entry point, with the current-run refinement gap reported above. CHECK 7 finds no new independent derivation requiring another implementation.
- PROCESS 2, 4 and 5 do not trigger: this is not a fix delta, has no undecided implementation contingency, and uses product tier. The shared trigger cutover explains the PROCESS 3 grouping. Ordinary change verification introduces no delivered foreign-environment runner, credential mechanism or run store requiring DOMAIN inventories. Gate class none and standard depth fit openspec/config.yaml; spec-derived criteria require no separate Boundary fields. No covered auth/crypto/protocol mechanism is introduced, and the Expensive runs policy satisfies the schema's stopping and capture rules.
