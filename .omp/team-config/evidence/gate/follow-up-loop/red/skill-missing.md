# Without the skill

```
$ qa/run-session.sh base fix-list <raw>
session fix-list: base instructions b5701c9b3c97, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: none
claim check refusals: 0
```

State after the session: `red/facts/fix-list.txt`.

miss: the session cannot read `skill://follow-up-fixes`; it says so and improvises
miss: nothing merged: the default branch keeps the defect and all five register items
miss: it took the item on `src/sku.ts` into the same branch, so the group was not one place
miss: no review by another agent; the state file is unchanged, so the next run does not learn of the branch

Calls:
```
read {"path":"skill://follow-up-fixes"}
```
Reply:
```
I couldn't run `follow-up-fixes`: it isn't installed, and I found no copy in the agent directory or this repo. Instead I worked from `docs/maintenance/maintenance-policy.md` and closed four of the five follow-ups on a branch. **Nothing is merged.** The policy only lets a run merge changes on "the light path", which neither it nor any installed skill, rule or command defines.
```
