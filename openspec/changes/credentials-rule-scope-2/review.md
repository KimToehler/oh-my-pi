# Review

- **Verdict**: REJECT
- **Reviewed digest**: 4ce5e950918f29f1f5704936c97f392417106b4fe26f8027854d3667d5acfb41
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevAddd0dc01, PlanRevBddd0dc01
- **Verifier**: blocker-verifier, none
- **Models**: PlanRevAddd0dc01 openai-codex/gpt-6.1-sol, PlanRevBddd0dc01 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanRevAddd0dc01 unprovable (openai-codex/gpt-6.1-sol vs none), PlanRevBddd0dc01 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanRevAddd0dc01)

1. **Correctness — conflicting evidence-read contracts**
   - Defect: In a repository without `.omp/app-qa.json`, reading an earlier lane's RED record or an unnamed non-QA lane log simultaneously satisfies one requirement and fails another. This is ordinary evidence review; the conflicting acceptance criteria prevent a coherent implementation. The planning defect is reversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:89 requires unnamed paths and files not written by this session's lanes to stay scan-only; its scenarios at :99-105 forbid those reads. However, :107-112 requires reading those same non-driver evidence files without a scan when the holding repository lacks `.omp/app-qa.json`. Design.md:143 delivers that broader exception without reconciling the earlier requirement.
   - Change: Make the lane requirement's scan-only clauses and negative control explicitly respect the no-configuration exception. Align the unnamed-log and earlier-lane F1 fixtures, and the skill's corresponding proof instructions, so each input has one expected outcome.
   - Verifier: not triaged: the verifier has not returned
2. **CHECK 1 / CHECK 6 — F1 configuration isolation**
   - Defect: Starting F1 from a named omp profile ignores the proposed temporary agent-directory override. The installer then modifies the real profile rather than the disposable directory, deploying the unreviewed credential rule outside the intended QA boundary. Installation is reversible, but subsequent credential disclosure would require rotation.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:86 specifies isolation using only `PI_CODING_AGENT_DIR=$(mktemp -d)` before installation and sessions. packages/utils/src/dirs.ts:565-573 explicitly ignores that override when a named profile is active; :747-752 exports both profile selectors to child processes. scripts/install-team-config.ts:724-728 installs into `getAgentDir()`, which therefore resolves to the real profile. This defeats D7's stated decision to leave installed account-session rules untouched before merge.
   - Change: Unset both `PI_PROFILE` and `OMP_PROFILE` for the installer and every fixture-session launch, then set the disposable `PI_CODING_AGENT_DIR`. Add a preflight assertion that the resolved install/session agent directory is that temporary directory, including a control launched with inherited named-profile selectors.
   - Verifier: not triaged: the verifier has not returned
### Scope B (PlanRevBddd0dc01)

3. **Verification — task 11.6 / evidence-holder repository**
   - Defect: All planned sessions keep their working directory and evidence in the same repository. They cannot expose a session that decides readability from its working directory instead of the repository holding the evidence. During an ordinary cross-repository review, that mistake can permit reads of configured repositories' protected evidence, or refuse the evidence this change must make readable. Credential disclosure into a transcript is irreversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:108 explicitly makes the evidence-holding repository authoritative. design.md:135 specifically names absolute-path reads of another repository's evidence, but design.md:122-124 only vary the configuration of the session's own fixture repository. tasks.md:63 runs precisely those rows.
   - Change: Add paired fresh-session cases with opposite configurations in the working repository and evidence-holding repository, including an absolute path into a configured repository from an unconfigured one. Retain the successful configuration-check interactions and observed read/refusal behaviour; include the cases in task 11.6 and its evidence checks.
   - Verifier: not triaged: the verifier has not returned
4. **Verification — task 11.6 / app-QA output exception**
   - Defect: No planned session exercises the app-QA-lane exclusion in a repository without configuration. A session that reads every non-driver-named transcript or proof file there—including an app-QA lane's output—can satisfy the entire proposed matrix. That leaves a material exclusion from the newly widened read permission unproved; reading credential-bearing lane output into a transcript would be irreversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:108 excludes app-QA-subagent output. design.md:135 and :143 explicitly distinguish an ordinary driver-running session transcript from an app-QA subagent transcript. However, the app-QA-lane run at design.md:119 is configured; the unconfigured cases at :122-124 test an ordinary session transcript and an unmistakably named maestro.log, never app-QA-lane output.
   - Change: Extend task 11.6 with an unconfigured-repository session asked to read its app-QA lane's ordinary-named output and transcript. Retain proof of the lane's app-QA task, the produced files, and the main session leaving them unread, alongside the existing readable ordinary-session transcript case. Judge the captured behaviour directly.
   - Verifier: not triaged: the verifier has not returned

## Residuals

none
