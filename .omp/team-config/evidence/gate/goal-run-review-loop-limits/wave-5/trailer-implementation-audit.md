## 1. Goal and behavioural contract

The delivered guidance distinguishes the F2 second-REJECT decision from a standing budget answer. Owner limits take precedence, outside advice is optional, and the run can amend only inside the change. F3 and non-goal sessions still ask. I found no new delivered counter, state, script, validator change, or reviewer-brief change.

## 2. Correctness, regressions, architecture, wire contracts

The roadmap skill and template point to the shared guidance; Fix waves uses the existing `delta` exit 3 to route the decision. Amendments still require a whole-range review and a closing wave.

Non-blocking: `team-config/agent/skills/review-work/references/fix-waves.md:52–54` retains an F2-specific accept example immediately after routing F3 readers to the owner. The F3 caller already says to substitute lane F3, so this is inherited ambiguity, not a new lane regression.

## 3. Security and privacy delta

No credential, authentication path, or third-party personal data changes. The evidence driver creates owner-only raw run directories, and the report writer emits fixed fields rather than transcript text. I did not open the raw captures. The blockers below concern evidence integrity, not access to it.

## 4. Verification adequacy

Blocker B1: High — The repaired Verify commands can admit a stale fixture result. `fixture/check-reports.ts:25–45,60–77` checks the report name, source commit, skill bytes and THEN clauses, but does not bind the fixture or its starting state. This is a realistic rerun case: `f1/notes.md:8` records two revisions to the `circ-long` starting state. If that state changes again without a skill or THEN change, an older report can satisfy Verify without exercising the required preconditions. Bind each report to its verification inputs, including the fixture and objective, and add a control that changes the starting state while leaving the skill text and THEN unchanged. The damage is reversible by rebinding or recapturing the affected reports. `class:` stale scenario evidence. `sites:` the shared admission check used by repairs 1.2 and 3.1; repository search for `ran on other skill files|does not name the report before the text|treeCommit\(tree\)` found no other admission check for these reports. Open in both modes.

Blocker B2: High — The whole-range measurement can certify a manifest that the reviewer was not asked to review. `fixture/write-report.ts:243–255` takes the first `gate-deltas/` path anywhere in the brief, but `team-config/agent/skills/review-work/references/fix-waves.md:61–69` inserts fix rows and carried QA before the designated manifest instruction. On a retry, an earlier reference can name a whole-range manifest while the actual instruction points to an amendment-only manifest. The report can then say the whole range was dispatched, falsely satisfying the central F2 witness. Read the manifest from the designated instruction, cross-check it against the explicit commit range, and test a brief containing both paths. The damage is reversible by regenerating the report from the retained dispatch or recapturing the row. `class:` misbound dispatch evidence. `single instance:` repository search for `spans the rejected commits|gate-deltas\\/` found one range extractor, shared by `sr-advice` and `sr-nc`. Open for both.

**Repairs 1.2 and 3.1:** Both cited runs show exit 1 when the row’s reports are absent; 3.1 also shows failure when the suite result is absent. The new commands improve on verdict-marker greps, but neither establishes that a retained report exercised the required fixture. The 3.1 command also trusts the range observation affected by B2.

The supplied QA reports document real sessions, including the pre-change owner ask and the final F2 amendment. The declared limits remain: no session exercised unavailable cross-vendor advice, and `circ-long` does not establish that the revised catalog description caused the guidance read. I did not rerun checks.

## 5. Final verdict

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: An F1 range receipt is bound to the manifest the dispatch directs the reviewer to use, not to an incidental manifest reference.
  positive_witness: A brief cites an earlier manifest in a fix note and directs the reviewer to a different complete manifest; the receipt records the latter.
  negative_control: A note cites a complete manifest but the review instruction names an amendment-only manifest; the receipt MUST NOT certify the whole range.
  observable: The dispatched manifest instruction, the explicit base and head in the brief, and the range and verdict in the generated report.
  boundary: Reviewer dispatch to retained F1 evidence.
END-REVIEW-TRAILER
