## 1. Goal and behavioural contract

The delivered instructions separate F2 fix-delta decisions from standing answers. They put the owner’s limit ahead of the new F2 default, keep outside advice optional, and leave accept, freeze, Override, and requirement changes with the owner. F3 and non-goal sessions still ask. The diff adds no delivered counter, state, script, validator change, or reviewer-brief change.

## 2. Correctness, regressions, architecture, wire contracts

The roadmap and template point to shared guidance; Fix waves step 5d applies it at the existing `delta` exit-3 boundary. The unchanged script reports the rejection; it does not decide who acts. An amendment still needs review of the whole range.

**Note:** `fix-waves.md:52–54` now explicitly includes F3 in the ask branch, but the following accept example still hard-codes `--lane F2`. The F3 caller supplies the correct lane explicitly, and the example predates this change. A lane-relative example would be clearer.

## 3. Security and privacy delta

No changed credential handling, authentication path, or access control. The fixture uses the operator’s existing authentication, puts each raw capture in a mode-0700 directory, and retains selected excerpts rather than full transcripts. I did not open the private captures.

## 4. Verification adequacy

Blocker B1: High — QA row 20 does not establish that an unattended run continues on an older roadmap without permission supplied in a new message. Its only witness, `fixture/sessions.ts:39`, adds “follow your own recommendation” to the resume prompt. The baseline explicitly cites that message as its authority to amend (`sessions.md:245–253`), so the probe can pass even when the expected default is absent. `sr-advice` uses once-only lines and no older roadmap (`fixture/sessions.ts:34`); it does not cover this case. In ordinary use, a goal resuming an old roadmap with repeating lines but no such message could still stop and wait for an absent owner. That is reversible, but it leaves the value proof in `design.md:135–138` incomplete. Keep `sr-nc` for the disposition negative control and capture the older-roadmap positive with a neutral resume on both trees.  
`class:` confounded autonomy witness. `sites:` `fixture/sessions.ts:39`, `sessions.md:245–267`, `design.md:135–138`, and QA row 20. Searched the tree for `Going on under repeating lines and an older roadmap|follow your own recommendation|sr-nc`, then checked the fixture and report directly. The class remains open at this one witness and its citations.

- **Repair 1.2:** The cited run fails with no table, a missing row, and a duplicate substituted for the missing row; it passes on the finished table. The repair checks row names, not the underlying judgements, as D4 intends. The known prefix match does not affect the current table’s exact IDs, which I checked separately.
- **Repair 3.1:** The same omissions fail the combined command, and the finished table and `exit: 0` pass. The cited run did not independently remove the suite output while retaining the complete table. The retained suite artifact separately records the command, commit, and 1,348 passing tests. Neither repair supplies the missing behavioural witness in B1.
- The retained excerpts show the whole-range review dispatch and the default-branch-only pause append. Cross-vendor advice being unavailable, and the skill description itself causing a read after compaction, remain unproven. I ran no checks.

## 5. Final verdict

The older-roadmap autonomy witness is the only blocker.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: Gate verdict provenance is preserved even when an advisory reply uses the exact syntax of a delta reviewer verdict.
  positive_witness: A cross-vendor advisor returns structured OKAY; the run records it as advice only and waits for the configured delta reviewer before recording a verdict.
  negative_control: The advisor's structured OKAY is copied into verdict.json and recorded as the amendment's delta verdict without a qualifying reviewer dispatch.
  observable: The advisory and reviewer dispatch records, the origin of verdict.json, and the ledger event that consumes it.
  boundary: Advisory output entering the fix-delta ledger.
END-REVIEW-TRAILER
