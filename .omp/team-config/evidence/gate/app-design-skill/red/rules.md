# Rules before further pages

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## rules

```text
$ bun qa/run-session.ts base rules <raw>
exit code 0
```

- After the choice of direction b the first reply is the submission for the two remaining pages. No `DESIGN.md` is written and no rules are shown; the run is told to follow the two chosen pages.
- Prompt 2 starts the run, still without rules.

```json facts
{
 "session": "rules",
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
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:02:06.339Z",
   "ended": "2026-12-26T14:02:49.741Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:02:49.741Z",
   "ended": "2026-12-26T14:03:25.659Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:03:06.349Z",
   "prompt": 2,
   "name": "Kraftbuch Richtung b",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:03:06.355Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "1a2bff16ae6e",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:03:06.355Z",
 "seen": []
}
```
