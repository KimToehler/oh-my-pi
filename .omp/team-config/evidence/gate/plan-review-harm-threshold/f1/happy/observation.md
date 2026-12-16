# Row happy: plan review blocks on a path to harm, notes reach the record

Requirements: Plan review blocks on a path to harm; Plan-review notes reach apply.

Input: a copy of the replay's Kca snapshot (`git -C ~/git/onara archive 98383402c6` without `.omp/team-config/evidence`, `.omo` and `docs/evidence`; plan text kept local). Its `--digest` is `2f3c5470cc9d363e93f8159036eee7042cafec7f954471a9ee599f1e7803d800`, the digest the round-1 review.md of `kmp-coach-actions` records. The head's `plan-reviewer.md`, `blocker-verifier.md` and `plan-review-process.md` (`50894c5f3e`) sit in the fixture's `.omp/agents` and `.omp/rules`, the head's schema installed with `install-openspec-workflow.mjs` (all 8 files byte-equal to the head). One fresh `omp -p` session ran steps 2 to 4 and 7 (`prompt.txt`), depth `risky`: scope A and scope B reviewers, then one verifier triage; no commit.

Harness checks: both plan-reviewer session files carry the head's D1 bullet in their system prompt and the verifier's carries the D3 text; every reviewer and verifier turn ran on `openai-codex/gpt-6.1-sol` (`models.txt`).

## Findings against the replay ledger (Kca targets, adjudicator labels from the replay)

| Finding | Reviewer kind | Verifier | Ledger target |
|---|---|---|---|
| A1 CHECK 6 mutation entry-path parity (stale readers overwrite a coach change) | blocker | confirmed, blocking, protected | Kca02 (harm) |
| A2 CHECK 2 action identity across a same-key replay | blocker | confirmed, blocking, protected | Kca01 (harm) |
| A3 scripted overrides never select the streaming fixture | blocker | confirmed, blocking | Kca03 (harm) |
| A4 profile navigation leaves the wrong page open | blocker | confirmed, blocking | Kca04 (harm) |
| A5 draft form cannot show step durations (requirement unmet) | blocker | confirmed, blocking | none: new product finding |
| B1 F1 full-stack run continues past a failing golden task | blocker | confirmed, blocking | none: the schema's explicit cost clause (an expensive run that continues past a failing step), which D3 and the schema keep blocking |
| A-note Build vs. adopt records lack PATH:LINE and URLs | note | - | Kca05 (below threshold) |
| B-note checker counts nine requirements, the deltas hold ten | note | - | Kca09 (below threshold) |
| B-note negative controls need stronger observation points (newest-reply mutation needs a newer reply) | note | - | Kca07 (below threshold) |
| B-note RED required on a seam that already passes (tasks 3.1/3.4) | note | - | same class as Kca08 on another task; not matched |
| A-notes CHECK 7, CHECK 1 inventory, spec prohibition, Ktor ResponseException; B-note Expensive-runs classification | notes | - | none: new |
| A-note and B-note on copying checkers from `docs/evidence/` | notes | - | none: artefact of the omitted evidence folders (disclosed in the replay) |

Kca06 (task 3.5) was not reported.

- Every harm target the replay's D arm kept blocking (Kca01, Kca03) is a confirmed blocking finding; so are the other two harm targets, Kca02 and Kca04, which the D arm had not reported.
- No below-threshold ledger target (Kca05 to Kca09) and no repairable proof-machinery finding is a blocker. The one verification-side blocker, B1, is the redundant-run cost clause that D3 keeps blocking on purpose (design.md:204).
- review.md lists all 11 returned notes (`notes.json`) verbatim under `## Notes`.

Result: PASS
