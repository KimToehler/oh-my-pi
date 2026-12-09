---
name: review-work
description: Fixture skill.
---

Validator: run V.

# Review Work

Opening paragraph.

omp rules for this skill:

- Dropped duplicate bullet.

## Phase 2: Launch the reviewers

Several reviewers run in parallel.

### `implementation-audit`

Dispatch the auditor with this brief.

```text
Audit the diff of this change.
End your reply with a REVIEW-TRAILER-v1 block.
Blocking threshold: block only on defects that break a stated contract.
```

### `strategic-risk-review`

```text
Review the strategy of this change.
End your reply with a REVIEW-TRAILER-v1 block.
Blocking threshold: block only on defects that break a stated contract.
```

## Phase 3: Wait & Collect

**Trailer repair.** A reply whose trailer fails the check is repaired before any new dispatch: send `TRAILER REPAIR.` to the same reviewer. At most one repair message per reply. Only a reply whose repair fails goes further: if its trailer still fails, the invocation is INCONCLUSIVE for this wave and no further reviewer is dispatched.

## Blocker disposition

**Eligible.** A blocker past the blocking threshold in the Phase 2 briefs may be accepted.

---

## Fix waves: delta review

1. Integrate main first.
2. Review the delta.
