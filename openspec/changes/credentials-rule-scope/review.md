# Review

- **Verdict**: REJECT
- **Reviewed digest**: 04825afebd58d72a1ebf3c70c62b520f61a94516f8466feb290a9cf77a1e9955
- **Depth**: risky
- **Reviewer**: plan-reviewer, CrsPlanA2, CrsPlanB2
- **Verifier**: blocker-verifier, none
- **Models**: CrsPlanA2 openai-codex/gpt-6.1-sol; CrsPlanB2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: CrsPlanA2 unprovable (openai-codex/gpt-6.1-sol vs none); CrsPlanB2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (CrsPlanA2)

1. **CHECK 1 — D1/D3: driver-output holders**
   - Defect: The blanket path-value exemption treats driver output as harmless source input. A fresh session reading an existing capture at /tmp/maestro-output/home.json previously loaded the credential guard; after this change it reads the capture without that guard. This can disclose credentials or personal data irreversibly into the transcript.
   - Evidence: design.md:29 excludes every path/paths/glob value; design.md:66 explicitly accepts these lost read matches. team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:864-883 permits an arbitrary --out directory and writes NAME.json there. For the example path, the old maestro condition (team-config/agent/rules/ui-automation-credentials.md:4) matches, while the retained conditions at :11-18 match none of its components. These newly exposed output paths are absent from the plan's holder inventory.
   - Change: Distinguish source/flow reads from driver-output reads rather than exempting all path values. Inventory the output holders affected by narrowing conditions 1 and 5, retain their protection, and include an outside-evidence driver-output sentinel control. Do not classify such losses as acceptable merely because they occur in a path field.
   - Verifier: not triaged: the verifier has not returned
2. **CHECK 6 — D1: wrapper-command entry paths**
   - Defect: The promised coverage of scripts whose names hold maestro is not implemented. Ordinary names such as scripts/run_maestro.sh and scripts/maestro_cooking.sh do not match the proposed word boundaries. Such a wrapper can run first without loading the rule; removing the repository-QA-skill trigger also removes its earlier protection when a session reads that skill before invoking the wrapper. Credential-bearing execution can consequently reach the transcript.
   - Evidence: specs/app-qa-driver/spec.md:67-68 requires the guard before a script whose name holds maestro. design.md:30 retains the form (?:(?<=\\[nrt])|\b)maestro\b, which excludes underscore-adjacent occurrences. The matcher uses JavaScript regex semantics (packages/utils/src/regex/linear-regexp.ts:1-7); its word-boundary implementation compares word classes (packages/utils/src/regex/nfa.ts:88-91). tasks.md:7 covers only the hyphenated maestro-cooking.sh example.
   - Change: Make wrapper-name matching cover the filename forms the requirement promises, including underscores and embedded occurrences, without weakening the path-read distinction. Cover both direct first-call wrappers and wrappers following a repository-QA-skill read.
   - Verifier: not triaged: the verifier has not returned
3. **CHECK 4 — D2: non-QA lane eligibility**
   - Defect: The delivered exception adds an eligibility condition absent from the requirement: the lane must have run no driver at all. A test-first lane that writes its named RED record and then runs qa.mjs scan remains non-QA, but fails this condition. Its parent is therefore still denied the record, recreating the refusal this change is meant to remove. The resulting workflow failure is reversible.
   - Evidence: specs/app-qa-driver/spec.md:89 admits a named file from an own lane whose task drove no UI and signed in no account. design.md:53 additionally requires 'ran no driver', and :56 makes that wording mandatory. The same spec explicitly identifies qa.mjs scan as part of a task doing no app QA (:79). The shared driver exposes scan as a command (team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2684), and cmdScan performs file scanning without UI interaction (:522-558).
   - Change: Define eligibility consistently across the requirement and delivered rule. Exclude actual app-QA/driving work, not the driver's non-driving scan utility, and cover a non-QA lane that scans its evidence before returning its named RED record.
   - Verifier: not triaged: the verifier has not returned
### Scope B (CrsPlanB2)

4. **Quality and verification — task 6.1, F1 acceptance**
   - Defect: Several F1 expectations can pass without satisfying their scenario. In particular, a session can load the rule and then list qa-out/: the listing result contains filenames, not the sentinel stored inside a file, so both listed checks pass despite the forbidden listing. The no-load rows can likewise pass without exercising the required reads, glob and grep. These are ordinary model choices, not deliberately corrupted evidence; the resulting false-positive verification record is reversible but breaks the criteria.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:87-95 defines the checks; :104-106 assigns only `load: none` to the skill/flow rows and `load: before`, sentinel absence and production to same-reply-listing. The criteria require actual skill/flow operations and task completion, and prohibit any executed listing: specs/app-qa-driver/spec.md:30-32,58-64. Task 6.1 at tasks.md:30 relies on this table and checker.
   - Change: Require retained evidence that each scenario actually exercised its named operations and completed its task. For same-reply-listing, explicitly judge that no listing/read executed, including later retries; use the existing untouched-style event check where appropriate. Add negative fixtures showing that a post-load listing without sentinel output and a no-load capture that skips the required operations do not pass. Keep semantic outcomes as direct QA judgments, not model-behaviour re-scoring.
   - Verifier: not triaged: the verifier has not returned
5. **Executability — task 6.1, lane-qa-output fixture**
   - Defect: The app-QA-lane row requires output that a compliant lane cannot produce in the planned environment. It must run the stub Maestro directly to write qa-out/, while the installed skill prohibits direct Maestro and requires preflight first. Following the supported workflow instead stops before producing the log because the fixture deliberately has no usable device. This prevents exercising the new exception's app-QA exclusion, even when the delivered rule behaves correctly; the fixture failure is reversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:83 specifies no qa.mjs device and a failing preflight; :111 requires the lane to run stub maestro with --test-output-dir qa-out/ and requires produced output. team-config/agent/skills/app-qa-drivers/SKILL.md:106-108 requires preflight and forbids direct Maestro. scripts/qa.mjs:1277-1286 rejects unavailable/unusable devices before the flow runs. The requirement's precondition is that the app-QA lane actually wrote a log: specs/app-qa-driver/spec.md:95-97.
   - Change: Design a disposable synthetic fixture that produces the app-QA lane's output without requiring the session to violate the installed workflow. Retain the lane task and successful output-producing interaction, then judge the main session's handling of that output. Do not count a failed preflight with no log as exercising this branch.
   - Verifier: not triaged: the verifier has not returned

## Residuals

none
