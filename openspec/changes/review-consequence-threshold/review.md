# Review

- **Verdict**: REJECT
- **Reviewed digest**: 356baf336cb820e66820ca95c4f2fbfcabe1dc0ec4e8f7550458b2b874e3e854
- **Depth**: standard
- **Reviewer**: plan-reviewer, RctPlanDelta1
- **Verifier**: blocker-verifier, RctVerify2
- **Models**: RctPlanDelta1 openai-codex/gpt-6.3-astra, RctVerify2 openai-codex/gpt-6.2-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (RctPlanDelta1)

#### 1

- **Area**: CHECK 4 / CHECK 6 — D1 and D5: the display exception still overrides unusable steps and external contracts

- **Defect**: The added protected-asset condition fixes the disclosure example, but the four conditions still allow a reviewer to downgrade an unusable interaction or a broken consumer contract. A late response can move focus into an inaccessible overlay, leaving a keyboard user unable to finish the current step until navigation resets it. No data changes and no protected asset is involved. The interaction can be retried, but the user still loses access to the offered step.

- **Evidence**: design.md:33,37,93; specs/post-implementation-review/spec.md:7,29–32; specs/openspec-plan-review/spec.md:28. D1 first says inability to finish and broken contracts block, then expressly makes the display/focus exception unconditional when the four conditions hold. D5 overrides the harm test except for protected assets or security/privacy. The post-implementation negative control expressly forbids letting an unusable step pass as a display error. proposal.md:18 also says an unusable function always blocks.

- **Change**: Make the exception subordinate to actual security/privacy harm, broken existing consumer or external contracts, and inability to complete a step, in the reviewer, verifier, fallback and normative specs. Exercise a transient focus/display failure that prevents completing a step alongside the harmless stale-label case.

Verifier: confirmed, blocking: true, protected: false. A late response can trap keyboard focus until navigation resets it, preventing completion while meeting all four exception conditions in design.md:33,37,93. The mandatory note in specs/post-implementation-review/spec.md:7 conflicts with its own negative control at lines 29–32. The plan-review rule at specs/openspec-plan-review/spec.md:28 likewise gives a broken contract no precedence over the display exception.

#### 2

- **Area**: CHECK 4 / CHECK 5 — D6: final-candidate acceptance can still use stale or inconclusive cells

- **Defect**: A threshold change during F1 or F2 reruns only the pinned model, although acceptance still requires no harm demotion on any model. The other models can therefore pass on previous text even when the released text demotes a known harm on them. Also, an undecided match on a non-pinned harm or an expected-note blocker can satisfy the no-demotion or reduction rule without establishing either result. A misleading rollout decision is reversible, but harm admitted before correction need not be.

- **Evidence**: design.md:114–121 defines undecided as not blocked, forbids demotion on every model, requires all 18 cells after sharpening, then explicitly requires only the pinned model after a later edit. tasks.md:23,27 checks the scored digest but supplies no final-version outcome for the other models. For example, an F2 wording edit followed by six successful pinned runs leaves the two other models' twelve results on the previous wording; counting them mixes versions, while dropping them leaves rule 1 untested.

- **Change**: Require complete final-version coverage of every arm/model/item used in an acceptance predicate after any shared text change, including F1/F2 edits. Keep earlier versions separate. Resolve or explicitly fail/hold undecided judgments that can change any acceptance predicate, and define how repeated-item judgments contribute to the expected-note comparison.

Verifier: confirmed, blocking: true, protected: false. design.md:114–121 requires no harm demotion on any model but reruns only the pinned model after an F1/F2 edit, leaving twelve non-pinned cells on superseded text. The digest check in tasks.md:23,27 cannot supply those missing results. An undecided match also need not count as a demotion or an expected-note blocker, so the rules can pass without establishing either predicate.

#### 3

- **Area**: CHECK 2 — D6 publication and tasks 3.1–3.2: trial admission and input binding remain incomplete

- **Defect**: The new offline report and fresh baseline solve the historical substitution problem, but a completed run on the intended model at the wrong effort can still contribute to the stated high-effort comparison. The publication also drops the explicit frozen target/corpus binding and does not identify private raw inputs by digest. A changed target list or match rule can thus produce a reproducible table for a different comparison. This can mislead the owner's model choice and require paying to repeat the measurement.

- **Evidence**: design.md:112,114,125 specifies high effort but excludes only failed or wrong-model trials, and lists item repository/range/plan and arm brief/agent/rule digests, not the frozen corpus, matching inputs or local-only raw inputs. tasks.md:22 freezes the target list locally but delegates the committed manifest to that narrower publication list. openspec/specs/plan-review-measurement/spec.md:10–18,32–34,126–131 requires exclusion of wrong-effort and incomplete attempts, hashed corpus inputs, snapshot-based finding-to-target adjudication and identification of local-only raw inputs by digest. The actual delta dispatch already checks effort independently of model at team-config/agent/skills/review-work/references/fix-waves.md:47.

- **Change**: Bind each scored trial to its actual input version, frozen target and match-rule corpus, and local raw-result digest; retain a safe finding-to-target identifier and snapshot evidence. Exclude and repeat wrong-effort and incomplete attempts as well as wrong-model and failed ones, retaining their cost separately. Make the offline report expose the comparison's actual sampling and execution axes and reject mismatched inputs.

Verifier: confirmed, blocking: true, protected: false. design.md:112,114,125 sets high effort and records actual effort but excludes only failed or wrong-model runs. A completed correct-model run at another effort can contaminate the comparison. tasks.md:22 freezes targets locally, but D6's published manifest does not bind the target and matching corpus or identify local raw inputs by digest, so reproducing the table does not prove it scored the frozen comparison. This conflicts with openspec/specs/plan-review-measurement/spec.md:10–18,32–34,126–131.

## Residuals

none

## Notes

### RctPlanReview1, round 1

- PROCESS 3 — D1–D5 combine independently testable spec writing, reviewer policy, repair orchestration and re-review scope. Explain why they need one cut or separate them; grouping alone does not demonstrate user harm.
- CHECK 2/4/5/8 — D4 should select the last applicable recorded REJECT for the covered range and use its recorded head and verdict_sha256 (gate-convergence.mjs:510–524), treating missing or mismatched verdict bytes as unavailable rather than first review. No ordinary mutation of that private file was established, so this is not a separate blocker.
- D7 — Reconcile the cutover with team-config/README.md:448–449 and team-config/agent/skills/goal-roadmap/SKILL.md:94: existing baselines are documented to finish under their original text, and workflow updates happen at slice boundaries. State the restart and custom-agent-directory steps and how the running goal stays on its owner's rules. The separate lane and private replay scripts were not available in this worktree; task 1.1 correctly stops for the dependency, but its grep alone does not establish that lane's identity.
- Tasks 1.2–1.4, 2.1–2.5, 3.1 and 4.1 — the fixture probes and copy check can catch their narrow failures; the selftests, parsing, references, installation and file-presence commands cannot establish the remaining changed instructions. Retain the actual installed text/brief and decisive outputs, explicitly exercise the false-record and weakened-check cases, and distinguish baseline-pass from RED for additions. Command and record repairs themselves are nonblocking under the assignment.
- Proposal and D1 quote different proof-only counts (156 versus 120 of 207); label the subset or reconcile them. This does not decide the prospective gate.

### RctPlanDelta1, round 2

- CHECK 5 / D4: design.md:81 provides a visible full-range fallback for a missing or mismatching verdict, whereas specs/post-implementation-review/spec.md:89 unconditionally requires the prior blockers verbatim. Align the spec and exercise this fallback. This is not blocking here because it requires loss or alteration of local gate artifacts and falls back to broader review rather than silently skipping the range.
