---
name: Jonas Brandt
date: 2026-12-19
status: scope confirmed by owner; no evidence for any trait
owner_answer: "2026-12-19, in chat: \"Ja, so passt der Umfang\""
evidence: none. The allowed sources (docs/product/research/evidence-ledger.md) do not mention strength training, protein targets or meal logging.
---
# Jonas Brandt, the strength-training meal logger

Every line below is a hypothesis. Do not derive requirements from it until a source backs it.

## Context
- Follows a strength-training plan and logs meals to hit a protein target.

## Top tasks
- Mark a planned meal as eaten in under ten seconds.
- Check the day's protein total against the target.

## Trust triggers
- Protein numbers per meal that add up to the day's total.

## Distrust triggers
- Rounded totals that hide the gap to the target.

## Copy tone
- Direct, numbers first.

## Anti-goals
- No social feed or streak pressure in the logging flow.

## Evidenced for all users, not for Jonas specifically
- Sharing consent off by default and asked for separately (E-07, E-09) applies to him as to every user; it is not a Jonas trait.
