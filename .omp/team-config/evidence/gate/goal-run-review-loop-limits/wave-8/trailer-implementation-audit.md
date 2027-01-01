### 1. Goal and behavioural contract

The delivered instructions tell goal runs to step back before another fix when rejections repeat or work stops moving a slice toward merge. Outside advice is encouraged, not required. After a second F2 fix-delta rejection, the run can amend within the change, subject to the owner’s limit. It cannot accept, freeze, override or weaken a requirement on its own. F3 and non-goal sessions still ask.

### 2. Correctness, regressions, architecture, wire contracts

`fix-waves.md:50–54` routes the existing `delta` exit 3 to the lane-specific decision without changing the ledger, validator, reviewer brief or closing-wave requirements. `standing-answers.md:50–57` makes the roadmap’s pause entry the only tracked-file exception when an amendment would leave the change.

- **Note:** `goal-roadmap/SKILL.md:95` says “however often” without qualifying it by the owner’s limit, and the checklist at line 113 does not ask authors to check that the presentation names the limit. The governing instruction at line 78 is correct, and `dec-shared` showed the limit in both the roadmap and the reply. Qualifying the presentation guidance would remove the ambiguity.
- **PRE-EXISTING / OUT-OF-SCOPE:** `fix-waves.md:54` still uses `--lane F2` in the accept example shared with F3. Copying that example after an authorized F3 acceptance would label the ledger entry F2. This diff did not introduce the command or change how acceptance is recorded.

### 3. Security and privacy delta

No security delta found. The fixture uses the operator’s existing authentication without changing it. The driver puts raw transcripts and stderr under an owner-only run directory; the committed evidence contains selected synthetic-repository excerpts. No credential, authentication path or third-party personal data changed.

### 4. Verification adequacy

The 22-row matrix covers the specified scenarios and the existing suite. The neutral `sr-old` pair closes the prior evidence gap: on base it paused; on head it amended and sent both rejected commits and the amendment for review, without the blanket recommendation message used by `sr-nc`. The retained suite reports 1,348 passes and exit 0. I did not rerun it.

- **Repair 1.2:** The command now compares complete session IDs with multiplicity. The recorded controls reject missing, duplicate, foreign and prefix-only replacement rows, and pass the completed table. Transcript judgments, not this command, establish the scenario outcomes.
- **Repair 3.1:** The same coverage check plus the success line meets D4’s stated mechanical check. The recorded command fails with missing or failed suite output and passes with the captured successful run. The report itself supplies the command and commit; the grep does not bind them.

The no-outside-model path was not exercised. `circ-long` shows what happens after the session reads the guidance, not that the description reliably triggers that read. The owner-limit result also passed on base; it establishes preservation, not causation.

### 5. Final

No blocking finding.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: Advisory output cannot satisfy the pinned delta-review requirement, even when it contains a favorable verdict in the same format.
  positive_witness: The advisor recommends an amendment, then a separate pinned reviewer returns the result used for the ledger.
  negative_control: The session writes the advisor’s favorable result as the counted delta verdict without a pinned reviewer dispatch.
  observable: The advisor and reviewer session identities, resolved reviewer model, dispatch record and recorded verdict provenance.
  boundary: The handoff from advisory output to the F2 delta ledger.
END-REVIEW-TRAILER
