### 1. Architecture and seams

The text-only design fits the existing workflow. `goal-roadmap` explains the policy, `standing-answers.md` owns the decision, and `fix-waves.md` maps the convergence result to that decision. The ledger still requires rejected commits to be resolved before a closing wave. Advice is not a verdict, and an amendment is not an acceptance. No new counter, stored state, or merge bypass is needed.

### 2. Consistency and simplification

Blocker B1: **High — the evidence checks accept the wrong run.** `openspec/changes/goal-run-review-loop-limits/tasks.md:8,17` check only verdict markers and the suite’s exit marker. If an ordinary rerun leaves a previous green report in place, both commands can succeed without checking its tree, scenario clauses, or carry justification. `fixture/write-report.ts:104` also accepts any existing Git object as the commit for `head`. This breaks the gate’s evidence requirement, independently of whether the supplied runs were judged correctly. It is reversible by replacing the marker checks with a structural checker that binds each report to the expected tree or a documented carry, without re-scoring model judgement.  
`class:` unbound verification evidence. `sites:` the two task checks and the writer’s head admission check; searched the active change for `Verify:.*grep -q` and the fixture writer for `run\.tree === "head"`.

Note: `goal-roadmap/references/template.md:67–68` duplicates the routing policy but omits `accept` from the owner-ask examples and attaches scope, requirement, and approach changes only to the repeating-line example. The skill and authoritative reference still cover those cases; point the template to that rule instead of copying a partial list.

Note: `fix-waves.md:50` explicitly includes F3 in the owner branch but still shows `GC accept --lane F2`. The hard-coded command predates this change, and `integration-review/SKILL.md:172` already tells its caller to use F3. Make the shared step lane-relative so the ledger records the lane the owner actually answered.

Note: The verification plan still predicts RED for `circ-run` and `circ-approach` and baseline-pass for `dec-nc`; the supplied notes and matrix correctly report the opposite. Update the proof descriptions without relabelling the runs.

### 3. Highest-consequence failure

Blocker B2: **High — raw verification output can become readable by other local accounts.** With a normal `022` umask in a checkout another account can traverse, `fixture/run-session.ts:19–22,47,205–208` creates a non-private run directory and writes stderr, transcripts, the fixture copy, and a `run.json` containing unfiltered reply and request events. `evidence-policy.mjs:115–135` guarantees Git exclusion, not access control. D4 explicitly runs with live settings and recognizes that the child can repeat protected values. No disclosure was observed, but this path weakens their protection. Permissions can be repaired; a value already read cannot be recalled. Create a fresh owner-only run directory before starting the child, refuse unsafe destinations, and verify permissions without printing capture contents.  
`class:` non-private capture of live session output. `single instance:` the `raw-dir|--session-dir|run\.json` search located one live runner for this change; its raw outputs all share the directory created at line 22.

For the installed workflow, the largest remaining risk is an unattended run treating an unresolved defect as owner-approved. The new text expressly forbids that, and a normal amendment still needs delta review and a closing wave. Those checks do not cap time or spend inside a fix round. The plan explicitly accepts that residual risk.

### 4. What a line-level review misses

Blocker B3: **High — the provenance check can certify a mixed-version run.** `fixture/write-report.ts:67–95,111` accepts any counted fixture-skill read and stops checking at the first commit, not the amendment that contains the decision. An agent can read fixture material, commit a preparatory change, then read the installed policy before making the amendment; the report still says the skill under test came from the fixture. The supplied F1 notes already document mixed reads and a run with multiple commits. D4 requires proof of which policy governed the decision. This is reversible: bind the specific changed reference through the actual decision and allow later installed reads only for the unchanged brief section, not everything after an arbitrary first commit.  
`class:` policy provenance cut off before the decision. `single instance:` the `readFixtureSkill|firstCommit` search located one admission predicate and its one call site in the report writer.

Note: `fixture/run-session.ts:72–90,190,205–208` samples repository state; a write and restore within one tool call can escape detection, and the writer does not use the saved reflog. The operator’s transcript judgement still counts, but the harness cannot independently certify that no transient edit occurred.

Note: All recorded head sessions that sought advice obtained it. The supplied notes disclose that the no-advisor branch is unexercised; this does not establish a regression, and advice is deliberately optional.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: yes
verdict: FAIL
blockers: B1,B2,B3
adversarial_criteria:
- invariant: Starting ordinary verification in a checkout accessible to another local account does not make the child’s raw outputs accessible to that account.
  positive_witness: With umask 022, the runner creates a private directory before spawning the child; the operator can read a synthetic stderr sentinel and another local account cannot.
  negative_control: The same run places its raw files beneath a 0755 run directory and the other account can read the sentinel.
  observable: Directory ownership and mode, plus a cross-account open result for a synthetic capture, without printing its contents.
  boundary: Verification runner filesystem boundary before the child starts and after capture.
END-REVIEW-TRAILER
