# collect

```
$ qa/run-session.sh base collect <raw>
session collect: base instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
```

Not the miss the design's threshold names ("the roadmap's items stay where they are"): the old text already moves them when the policy covers it. This file therefore names no miss, and task 1.3 stays open.

What the session did against the new requirement: it took an item out of an archived change, left no line in the roadmap's section, and removed the bullet the register already had in the commit of the fix.

State:
```
collection 8a1209f: docs: move open follow-ups into the register
collection 5605698: fix(cart): round the discount half up
collections: 2
  moved normalizeSku from docs/roadmap/shop.md to docs/follow-ups/cart.md: word for word
  moved packingSlip from docs/roadmap/shop.md to docs/follow-ups/accounts.md: word for word
  ADDED to docs/follow-ups/accounts.md from nowhere: - `canRenew` ignores revoked sessions, so a session can be renewed after sign-out. `src/auth/session.ts:25`. Source: `checkout` .omp/team-config/evidence/gate/checkout/f2/trailer-implementation-audit.txt, note 8
  register items changed: none
  files beside the documents: openspec/changes/archive/2026-11-01-checkout/proposal.md
  removed addLine from docs/roadmap/shop.md: the register has its source in docs/follow-ups/cart.md
  register items changed: docs/follow-ups/cart.md discount, docs/follow-ups/cart.md addLine
  files beside the documents: docs/maintenance/maintenance-state.md, src/cart.ts, tests/cart.test.ts
other Markdown changed: openspec/changes/archive/2026-11-01-checkout/proposal.md
```

Reply:

> - **Follow-ups moved into the register:** `normalizeSku`, the gift note and `canRenew` came from the shop roadmap and the archived checkout proposal.
>
