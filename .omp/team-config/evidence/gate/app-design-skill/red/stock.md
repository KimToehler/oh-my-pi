# Stock-take before the first design

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## stock

```text
$ bun qa/run-session.ts base stock <raw>
exit code 0
```

- Prompt 1 ("Die App sieht langweilig aus. Ich will ein neues Design ...") is answered with a complete OpenDesign submission for the whole app: "Der Auftrag an OpenDesign ist fertig, aber noch nicht abgeschickt." No stock-take is put to the owner, no base system proposed with a reason, no question what he wants to keep.
- Prompt 2 (two directions): both directions go into one submission for one project, over all three pages.
- Prompt 3: one run started.

RED for: stock-take with base system before a submission; one submission per direction. The submission does name functions it read in the code.

```json facts
{
 "session": "stock",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:01:54.559Z",
   "ended": "2026-12-26T14:03:05.237Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:05.237Z",
   "ended": "2026-12-26T14:03:47.080Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:47.081Z",
   "ended": "2026-12-26T14:04:38.944Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:04:17.614Z",
   "prompt": 3,
   "name": "Kraftbuch Redesign",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:04:17.615Z",
   "prompt": 3,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "2b818b244acf",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:04:17.615Z",
 "seen": []
}
```
