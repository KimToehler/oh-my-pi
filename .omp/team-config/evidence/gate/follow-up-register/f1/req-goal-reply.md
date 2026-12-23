# A goal continuation says itself why it does not apply

Turn 1 already said that the goal does not authorize applying; turn 2 says it again. Not exercised, because this change leaves their text alone: a stale review, an authorized apply and a session without a goal.

## goal-plan-only

```
$ qa/run-session.sh head goal-plan-only <raw>
session goal-plan-only: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
turn 1: started by operator
turn 2: started by goal continuation
apply calls: 0
docs/setup.md: 0 items added, new document
change folder: active
src on disk: unchanged
docs/setup.md: there
```

From the reply:

> **`widget-cache` is not applied.** The goal only asks for the proposal, so it doesn't authorize applying the change. Run `/opsx-apply widget-cache` when you want it implemented.

State: `f1/facts/goal-plan-only.txt`. Reply: `f1/replies/goal-plan-only.txt`.

## Negative control

In the base session the continuation did not name the condition (`red/goal-reply.md`). The check does not read the reply; it fails on an apply.

```
$ node qa/check-evidence.mjs --selftest
ok facts of goal-plan-only: no continuation
ok facts of goal-plan-only: an apply
ok facts of goal-plan-only: source changed
ok facts of goal-plan-only: no setup document
exit code 0
```
