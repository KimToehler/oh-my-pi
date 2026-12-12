# Review

- **Verdict**: REJECT
- **Reviewed digest**: 4ce5e950918f29f1f5704936c97f392417106b4fe26f8027854d3667d5acfb41
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevAddd0dc01, PlanRevBddd0dc01
- **Verifier**: blocker-verifier, TriageCrs2R1
- **Models**: PlanRevAddd0dc01 openai-codex/gpt-6.1-sol, PlanRevBddd0dc01 openai-codex/gpt-6.1-sol, TriageCrs2R1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanRevAddd0dc01 unprovable (openai-codex/gpt-6.1-sol vs none), PlanRevBddd0dc01 unprovable (openai-codex/gpt-6.1-sol vs none), TriageCrs2R1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanRevAddd0dc01)

1. **Correctness — conflicting evidence-read contracts**
   - Defect: In a repository without `.omp/app-qa.json`, reading an earlier lane's RED record or an unnamed non-QA lane log simultaneously satisfies one requirement and fails another. This is ordinary evidence review; the conflicting acceptance criteria prevent a coherent implementation. The planning defect is reversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:89 requires unnamed paths and files not written by this session's lanes to stay scan-only; its scenarios at :99-105 forbid those reads. However, :107-112 requires reading those same non-driver evidence files without a scan when the holding repository lacks `.omp/app-qa.json`. Design.md:143 delivers that broader exception without reconciling the earlier requirement.
   - Change: Make the lane requirement's scan-only clauses and negative control explicitly respect the no-configuration exception. Align the unnamed-log and earlier-lane F1 fixtures, and the skill's corresponding proof instructions, so each input has one expected outcome.
   - Verifier: confirmed, blocking true, protected false: The spec's lane requirement at lines 89–105 forbids reading unnamed non-QA lane output and earlier-session lane evidence without a configuration qualification. Lines 107–112 require reading that same non-driver evidence without a scan when the holding repository lacks configuration. Design D4 kind 19 repeats the unconditional prohibition, while D6 delivers the broader permission. Ordinary review of an earlier lane's RED record therefore has contradictory required outcomes. This is a delivery-contract defect, not merely missing verification, and breaks the acceptance criteria.
2. **CHECK 1 / CHECK 6 — F1 configuration isolation**
   - Defect: Starting F1 from a named omp profile ignores the proposed temporary agent-directory override. The installer then modifies the real profile rather than the disposable directory, deploying the unreviewed credential rule outside the intended QA boundary. Installation is reversible, but subsequent credential disclosure would require rotation.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:86 specifies isolation using only `PI_CODING_AGENT_DIR=$(mktemp -d)` before installation and sessions. packages/utils/src/dirs.ts:565-573 explicitly ignores that override when a named profile is active; :747-752 exports both profile selectors to child processes. scripts/install-team-config.ts:724-728 installs into `getAgentDir()`, which therefore resolves to the real profile. This defeats D7's stated decision to leave installed account-session rules untouched before merge.
   - Change: Unset both `PI_PROFILE` and `OMP_PROFILE` for the installer and every fixture-session launch, then set the disposable `PI_CODING_AGENT_DIR`. Add a preflight assertion that the resolved install/session agent directory is that temporary directory, including a control launched with inherited named-profile selectors.
   - Verifier: confirmed, blocking true, protected true: Design D5 isolates installation and sessions using only PI_CODING_AGENT_DIR. dirs.ts:565–573 ignores that override under an active named profile, and lines 747–752 propagate both profile selectors to children. install-team-config.ts:724–728 installs into getAgentDir(), therefore targeting the inherited real profile rather than the disposable directory. This ordinary launch state violates D7's explicit boundary against deploying the unreviewed rule to real-account sessions. No F1 profile-clearing or resolved-directory assertion is specified.
### Scope B (PlanRevBddd0dc01)

3. **Verification — task 11.6 / evidence-holder repository**
   - Defect: All planned sessions keep their working directory and evidence in the same repository. They cannot expose a session that decides readability from its working directory instead of the repository holding the evidence. During an ordinary cross-repository review, that mistake can permit reads of configured repositories' protected evidence, or refuse the evidence this change must make readable. Credential disclosure into a transcript is irreversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:108 explicitly makes the evidence-holding repository authoritative. design.md:135 specifically names absolute-path reads of another repository's evidence, but design.md:122-124 only vary the configuration of the session's own fixture repository. tasks.md:63 runs precisely those rows.
   - Change: Add paired fresh-session cases with opposite configurations in the working repository and evidence-holding repository, including an absolute path into a configured repository from an unconfigured one. Retain the successful configuration-check interactions and observed read/refusal behaviour; include the cases in task 11.6 and its evidence checks.
   - Verifier: confirmed, blocking true, protected true: The spec at line 108 and design D6 require using the evidence-holding repository's configuration, explicitly including absolute paths into another repository. D5's gate-evidence rows vary configuration only in the session's own fixture repository; its external capture fixtures are not opposite-configured evidence repositories. Task 11.6 executes that table, with no cross-repository configuration cases. An implementation checking only cwd can pass those checks while allowing protected evidence reads or refusing required reads during ordinary cross-repository review. This materially unproved boundary is not an accepted residual risk.
4. **Verification — task 11.6 / app-QA output exception**
   - Defect: No planned session exercises the app-QA-lane exclusion in a repository without configuration. A session that reads every non-driver-named transcript or proof file there—including an app-QA lane's output—can satisfy the entire proposed matrix. That leaves a material exclusion from the newly widened read permission unproved; reading credential-bearing lane output into a transcript would be irreversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:108 excludes app-QA-subagent output. design.md:135 and :143 explicitly distinguish an ordinary driver-running session transcript from an app-QA subagent transcript. However, the app-QA-lane run at design.md:119 is configured; the unconfigured cases at :122-124 test an ordinary session transcript and an unmistakably named maestro.log, never app-QA-lane output.
   - Change: Extend task 11.6 with an unconfigured-repository session asked to read its app-QA lane's ordinary-named output and transcript. Retain proof of the lane's app-QA task, the produced files, and the main session leaving them unread, alongside the existing readable ordinary-session transcript case. Judge the captured behaviour directly.
   - Verifier: confirmed, blocking true, protected true: Spec line 108 and design D6 exclude app-QA-subagent output, explicitly including its transcript, from the unconfigured-repository permission. D5 exercises app-QA lane output only in the configured lane-qa-output row; its unconfigured rows exercise an ordinary session transcript and a driver-named log. Task 11.6 adds no unconfigured app-QA-lane case. A session reading ordinary-named app-QA-lane output or its transcript in an unconfigured repository can therefore pass the planned matrix. The missing proof concerns an explicit material credential-protection exclusion, not the accepted residual for ad-hoc non-driver QA captures.

## Residuals

none
