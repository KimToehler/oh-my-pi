# Review

- **Verdict**: REJECT
- **Reviewed digest**: 9a1ee5f31d7b41fc6a38ff9d8688d291018eda06a7fef9aa4820b10d7c34a02c
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA1, PlanReviewB1
- **Verifier**: blocker-verifier, BlockerVerifyR1
- **Models**: PlanReviewA1 openai-codex/gpt-6.1-sol; PlanReviewB1 openai-codex/gpt-6.1-sol; BlockerVerifyR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanReviewA1)

#### Blocker 1

- **Area**: CHECK 7 — D2 setting-value acceptance
- **Defect**: The proposed check treats successful Setting.parse as acceptance, but parsing omits setting-specific validation. A normal documentation mistake such as `omp config set wait.idleTimeout banana` therefore passes the new installer check even though omp rejects it. This breaks the new requirement; the resulting install is reversible.
- **Evidence**: openspec/changes/app-qa-takeover-setting/design.md:52 specifies parsing as the value check; specs/team-config-install/spec.md:6 requires every value to be accepted. packages/coding-agent/src/config/registry.ts:620-622 only parses and normalizes; :723-734 separately applies items/validate checks. packages/coding-agent/src/tools/settings.ts:1435-1444 declares wait.idleTimeout as a string but rejects invalid durations through validate. The real write invokes assertWritable at packages/coding-agent/src/config/settings.ts:1355.
- **Change**: Validate each parsed value with setting.assertWritable(setting.parse(value)), without writing settings. Include a semantically invalid string or bounded number among the refusal cases.
- **Verifier**: confirmed, blocking true, protected false: D2 specifies parse-only value checking, but registry.ts:620-622 only parses/normalizes; assertWritable at :723-734 separately runs validate. tools/settings.ts:1435-1444 accepts strings structurally but rejects invalid durations, and config/settings.ts:1355 invokes assertWritable on writes. Thus `omp config set wait.idleTimeout banana` passes the planned checker despite violating the delta requirement that each value be accepted. An ordinary documentation error triggers this delivery defect.

#### Blocker 2

- **Area**: CHECK 6 — D3 host-menu entry path
- **Defect**: The restructuring moves the unconditional prohibition on app/title window selectors into dialog-only step 1, while explicitly directing host-menu checks to skip that step. A host-menu session resolving its window can consequently use `computer.window({app: HOST})`, violating the existing unconditional lookup contract. The retained catch may suppress the error, but does not restore that contract; the instruction regression is reversible.
- **Evidence**: openspec/changes/app-qa-takeover-setting/design.md:70 routes host-menu checks through steps 4 and 3 only; :71 places sentence 8 (the forbidden lookups) in step 1; :74 gives step 4 only sentences 11, 16 and 17. team-config/agent/skills/app-qa-drivers/SKILL.md:121 currently prohibits both computer.window({app}) and computer.window({title}) unconditionally. openspec/specs/app-qa-driver/spec.md:407 requires that prohibition for sessions using the prelude, including host-menu sessions.
- **Change**: Keep the app/title selector prohibition in the shared lead, applicable to both paths. Specify opening the host window by an id from its filtered listing, without requiring dialog classification.
- **Verifier**: confirmed, blocking true, protected true: D3 routes host-menu checks to step 4, skipping step 1 where it places the app/title selector prohibition. Step 4 includes only sentences 11, 16 and 17, leaving host-window opening without that prohibition or the id-opening instruction. This weakens the unconditional contract in SKILL.md:121 and openspec/specs/app-qa-driver/spec.md:407. The shared catch does not restore the forbidden-selector contract. Gate.md accepts absence of host-menu F1, not weakening its rules; ordinary host-menu resolution triggers the regression.

### Scope B (PlanReviewB1)

#### Blocker 3

- **Area**: Verification coverage — installer references
- **Defect**: The planned tests can all pass when the checker completely ignores dotted setting-name spans after “setting”. This leaves part of the new requirement unproved and allows the same stale-reference failure to recur. Trigger: an ordinary shipped instruction names a removed setting using that supported form. Impact: deploy succeeds with an unsupported instruction; reversible by correcting and redeploying it.
- **Evidence**: specs/team-config-install/spec.md:6 requires checking a dotted key after the word “setting”; design.md:51 explicitly makes this reference form 4. However, tasks.md:11 and design.md:140 specify one test per scenario, and specs/team-config-install/spec.md:12-34 exercise unknown names only through commands/URLs and invalid values through assignments/set commands. None exercises an unknown name in form 4. The repository-wide success test at tasks.md:13 cannot detect an implementation that ignores those spans.
- **Change**: Add named installer cases for valid and unknown dotted setting-name spans after “setting” (and “settings”, promised by D2). Require the unknown-name case to fail before creating or changing the target, with file/line/reference/reason assertions, and retain its behavioural RED output.
- **Verifier**: confirmed, blocking true, protected false: D2 promises form-4 dotted spans after `setting` or `settings`, but tasks.md 2.1 and design's verification plan require tests per delta scenario, none of which exercises an unknown setting through form 4. The repository-success check in task 2.2 cannot distinguish checking valid spans from ignoring them, and F1 req-install merely cites those tests/deploy. A checker ignoring form 4 can therefore pass every planned check while allowing shipped instructions naming removed settings. This leaves a material part of the installer requirement unproved.

## Residuals

none
