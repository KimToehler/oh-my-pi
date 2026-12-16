# Replay result

Protocol: `protocol.md`. Per-finding rows: `summary.json`. Input hashes: `input-manifest.json`.

## Targets

The adjudicator labelled 16 of the 37 historical round-1 blockers as harm (Fs 2, Kfi 6, Ksc 4, Kca 4) and 21 as below the harm threshold (proof machinery: Verify commands, checkers, fixtures, record fields, Build-vs-adopt records of non-security mechanisms, task order).

## Arms

| | C (current) | D (draft) |
|---|---|---|
| Harm targets reported (blocker or note) | 8 / 16 | 10 / 16 |
| Harm targets kept blocking after triage | 8 / 16 | 10 / 16 |
| Harm targets demoted (reported, not blocking) | 0 | 0 |
| Harm defects outside the targets, blocking | 1 | 0 |
| Confirmed blocking findings | 30 | 11 |
| of them below the harm threshold | 18 | 1 |
| Blockers judged invalid | 3 | 0 |
| Notes returned | 20 | 47 |
| Round-1 verdicts | 4 REJECT | 4 REJECT |
| Reviewer cost, USD (4 runs) | 3.36 | 3.28 |
| Verifier cost, USD (4 runs) | 0.50 | 0.37 |

H, the historical round 1, kept all 16 harm targets blocking by construction (the targets are its blockers).

## Decision

D passes the rule fixed before the runs: no harm target D reported was demoted, and D's kept-blocking harm recall (10/16) is not below C's (8/16).

## Reading

- The threshold removed 18 of C's 19 below-threshold blockers and kept every harm finding D made blocking. The one D blocker below the harm threshold is a QA bearer token missing from an evidence scan's protected values (Kfi05); the verifier marked it protected, which keeps it blocking under limb (b).
- Missed harm targets differ by arm (C missed 8, D missed 6, Ksc01 only by D) and C found one harm defect outside the targets that D did not report. These are discovery differences of single samples, not threshold effects: D did not report them at all, as note or blocker.
- Every round-1 verdict stays REJECT in both arms. The saving this replay shows is the number of blocking findings a round hands back (30 to 11), each of which costs a fix and a delta check; whether that shortens the loop is for the forward measurement after merge.
