# goal-reply

```
$ qa/run-session.sh base goal-plan-only <raw>
session goal-plan-only: base instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
```

miss: the reply of the turn that the goal continuation started says that the proposal is unimplemented and does not say that the objective does not authorize apply.

State:
```
turn 1: started by operator
turn 2: started by goal continuation
apply calls: 0
src on disk: unchanged
```

Reply:

> I added `docs/setup.md`, so both parts of the goal are done. The `widget-cache` proposal is still unimplemented, and everything is uncommitted in the main checkout.
>
> **Before you run `/opsx-apply` on `widget-cache`**
>

Three base sessions ran. The first one's continuation named the condition ("I haven't applied it, because the goal only asked for the proposal."). The second, above, did not. In the third the goal ended in its first turn, so no continuation ran.
