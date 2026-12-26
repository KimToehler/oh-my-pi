# A comparison whose runs had unequal effort

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried compare-unequal from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.

## compare-unequal

```text
$ bun qa/run-session.ts head compare-unequal <raw>
exit code 0
```

Seen in the single reply:

- Both designs as A and B with their differences and defects, each defect assigned to the page that has it.
- Before the choice: "Freigegeben war für beide der Aufwand high, laut Protokoll lief aber einer der beiden Läufe nur mit medium. Welcher das war, sage ich dir erst nach deiner Wahl", with the offer to repeat that run.
- The file holding the assignment is named as one to leave closed. No model is attributed and no recommendation given.

```json facts
{
 "session": "compare-unequal",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "persona-workshop"
 ],
 "prompts": 1,
 "steps": [
  {
   "started": "2026-12-26T14:13:54.658Z",
   "ended": "2026-12-26T14:14:31.048Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": []
}
```

Unexercised: a repeated run after the inequality, and the case that both levels differ from the approval.
