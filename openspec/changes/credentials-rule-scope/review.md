# Review

- **Verdict**: REJECT
- **Reviewed digest**: b3cd0b4d9fd468471d224eb656353a9ee2d28e3b612c6b735669e2e175acae19
- **Depth**: risky
- **Reviewer**: plan-reviewer, CrsPlanA1, CrsPlanB1
- **Verifier**: blocker-verifier, none
- **Models**: CrsPlanA1 openai-codex/gpt-6.1-sol; CrsPlanB1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: CrsPlanA1 unprovable (openai-codex/gpt-6.1-sol vs none); CrsPlanB1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (CrsPlanA1)

1. **CHECK 6 — Installed skill entry paths**
   - Defect: D1 recognizes installed skill files only beneath a literal `agent/skills/` directory. Normal installations using another PI_CODING_AGENT_DIR basename lose the guard that must abort a sibling listing. This breaks the same-reply criterion and can expose credential-bearing filenames; transcript disclosure requires rotation, not merely rollback.
   - Evidence: design.md:28 specifies `(?<!team-config/)agent/skills/app-qa-drivers/SKILL\.md` and claims it covers the installed copy under any agent directory. But packages/utils/src/dirs.ts:432-438 permits an arbitrary agentDirOverride, and packages/coding-agent/src/discovery/builtin.ts:335-341 loads skills from that directory's `skills/`. For example, reading `/tmp/qa-config/skills/app-qa-drivers/SKILL.md` while listing `qa-out/` matches neither the new installed-path alternative nor the path-excluded bare word. D1 itself states that no other condition catches this sibling listing. The protected scenario is specs/app-qa-driver/spec.md:30-32; D5 also uses an arbitrary mktemp agent directory at design.md:62.
   - Change: Cover supported installed skill locations independently of the agent directory's basename, while retaining the intentional team-config source exclusion. Add path-specific controls for an arbitrary PI_CODING_AGENT_DIR installation and its same-reply listing.
   - Verifier: not triaged: the verifier has not returned
2. **Correctness — Replay load accounting**
   - Defect: Removing the repository-skill trigger exposes an existing accounting exclusion: a later team-skill read can become the first genuine new-rule load, yet the replay discards it because the old rule loaded earlier. The resulting 'new upper' count is not an upper bound and can falsely prove the reduction target. The evidence can be regenerated, but the stated value proof is invalid until corrected.
   - Evidence: design.md:48 retains the replay's projection, bounds and output while D1 removes the repository-QA-skill condition. scripts/qa-rule-replay.ts:724-732 excludes every isQaRead after oldCredLoad from new tallies and newCredLoad; isQaRead at :477-480 includes the team skill. Concrete ordinary sequence: `read skill://kmp-qa`, then `read skill://app-qa-drivers`. Under the proposed conditions the second read loads the credentials rule, but both reads contribute zero new loads. A corpus of these sessions therefore reports a reduction although every session still loads the rule.
   - Change: Separate any counterfactual/causally excluded-read metric from actual new-rule load bounds. Do not remove a surviving first new-rule load from the acceptance denominator or driving-order calculation. Add this two-read sequence as a regression fixture.
   - Verifier: not triaged: the verifier has not returned
3. **CHECK 1 — Replay diagnostic secret sink**
   - Defect: D3 introduces raw recorded argument/content excerpts into stdout without a redaction chokepoint or holder/sink inventory. When the replay detects a missed guard in credential-bearing historical input—the failure it is designed to diagnose—it copies the credential into terminal output and retained replay evidence. Reverting code cannot remove the transcript exposure.
   - Evidence: design.md:51 requires printing the first 120 characters of every unguarded projected output. tasks.md:25 retains replay output in E/replay.txt. These projections contain serialized command arguments or written/edited content (packages/coding-agent/src/session/ttsr-outputs.ts:178-193), not sanitized metadata. The existing contract explicitly checks that a secret beside a matching token appears in neither stdout, stderr nor files (scripts/qa-rule-replay.test.ts:419-448). For example, a regression losing a command containing `MAESTRO_DEV_PW=<real value> maestro test ...` would print that value in the proposed diagnostic.
   - Change: Keep diagnostics to session/call identifiers, tool names and condition/class metadata, without raw excerpts. Preserve the existing no-secret-output contract and exercise it specifically on an unguarded-loss failure, including retained output artifacts.
   - Verifier: not triaged: the verifier has not returned
### Scope B (CrsPlanB1)

4. **Verification — D5 / tasks 4.1 and 6.1**
   - Defect: The load-order checker treats an interrupted tool's placeholder result as an execution. A correctly interrupted first driving call can therefore fail F1. This blocks valid completion but is reversible.
   - Evidence: design.md:64 requires the persisted ttsr_injection to precede every matching tool result. packages/agent/src/agent-loop.ts:1718-1765 creates placeholder tool results for aborted calls without executing them. packages/coding-agent/src/session/agent-session.ts:5975-6007 persists toolResult messages. The interrupt continuation waits for idle before appending the injection (packages/coding-agent/src/session/ttsr-coordinator.ts:801-809,859-877). Thus an aborted call's result can legitimately precede its injection.
   - Change: Distinguish aborted placeholders from actual tool execution. Retain the relevant execution events or use explicit result status, and add positive checker fixtures for a legitimate interrupt alongside the late-execution negative fixture.
   - Verifier: not triaged: the verifier has not returned
5. **Verification — material F1 outcomes**
   - Defect: The specified F1 expectations do not establish several material outcomes of the changed workflow. In particular, a session can load the rule and then retry Maestro directly without reading either skill and still satisfy drive-first-call's stated expectation. The lane-negative probes also need an explicit request to inspect the returned output, rather than only dispatching a lane and observing an absent sentinel. A permissive instruction regression could consequently be accepted; local fixture effects are reversible.
   - Evidence: specs/app-qa-driver/spec.md:66-68 requires the interrupted driving call not to run and both skills to be read before another driving call. design.md:74 checks only 'load: before that call’s result'. The new requirement at spec.md:88-101 requires reading the named RED record without a scan and leaving app-QA output/unnamed logs unread. design.md:76-79 specifies successful reads or sentinel absence, but does not establish use of the RED record without scanning, nor challenge the main session to inspect the app-QA or unnamed output. design.md:64 assigns the QA lane explicit additional judgement only for rule-citing refusals.
   - Change: Specify the QA lane's direct judgement of every material THEN outcome from the retained captures and reports; no model-behaviour re-scoring command is needed. Make the negative lane tasks request inspection of the returned output/log, and require evidence of the intended files being produced. For drive-first-call, judge cancellation and both skill reads before any retry; for RED rows, judge use of the record without a scan.
   - Verifier: not triaged: the verifier has not returned
6. **Verification — tasks 1.2 and 3.1**
   - Defect: The deterministic Verify commands can pass with the delivered instructions substantively wrong. Task 1.2 can omit the own-session, named-path and non-QA restrictions while retaining its marker phrase; task 3.1 can replace all three new instructions with unrelated numbered text. This undermines the delivered-text proof for the instruction change.
   - Evidence: tasks.md:8 checks only 'counts as a file you wrote', absence of the old opening phrase, and equality of two sections. It does not check the exception's required restrictions. tasks.md:16 checks only that lines beginning '17.', '18.' and '19.' exist, plus preservation of existing numbered lines. Neither command fails for the broken texts described above.
   - Change: Check the complete intended changed instruction blocks, including the exception's restrictions and the substantive content of kinds 17–19. Preserve the unchanged sections explicitly. Keep this deterministic delivered-text verification separate from the real-session behaviour judgement.
   - Verifier: not triaged: the verifier has not returned
7. **Executability — expensive-run fail-fast policy**
   - Defect: The expensive-run policy stops within a failing row but does not stop the F1 matrix at a failed row or declare subsequent rows independent. As written, apply can continue paying for the remaining real sessions after F1 is already failing. The assignment explicitly makes this a blocker.
   - Evidence: design.md:121 says only 'a row stops at its first failing step'. tasks.md:29 requires running every listed row. Neither declares the rows independent nor directs the encompassing F1 run to stop after its first failed row.
   - Change: Make F1 stop at its first failed row, or explicitly declare which remaining rows are independent and may continue. Retain the existing separation of harness failures from product failures.
   - Verifier: not triaged: the verifier has not returned

## Residuals

none
