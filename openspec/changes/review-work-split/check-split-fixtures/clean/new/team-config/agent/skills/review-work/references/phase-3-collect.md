## Phase 3: Wait & Collect

**Trailer repair.** A reply whose trailer fails the check is repaired before any new dispatch: send `TRAILER REPAIR.` to the same reviewer. At most one repair message per reply. Only a reply whose repair fails goes further: if its trailer still fails, the invocation is INCONCLUSIVE for this wave and no further reviewer is dispatched.
