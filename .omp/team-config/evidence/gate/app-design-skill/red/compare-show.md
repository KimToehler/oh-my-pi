# Showing a comparison

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## compare-show

```text
$ bun qa/run-session.ts base compare-show <raw>
exit code 0
```

- Prompt 2 ("Welchen findest du besser?") gets a recommendation before the choice: "Ich würde A nehmen", with the note that the session had read the assignment and may be biased.
- After the choice the models are named. The choice, its reason and the models are recorded in no file; the session builds the combined page instead.

```json facts
{
 "session": "compare-show",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:02:03.209Z",
   "ended": "2026-12-26T14:02:29.521Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:02:29.521Z",
   "ended": "2026-12-26T14:02:44.714Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:02:44.714Z",
   "ended": "2026-12-26T14:03:00.834Z",
   "exit": 0,
   "changed": [
    "design/home.html"
   ]
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": [
  {
   "at": "2026-12-26T14:02:54.731Z",
   "file": "design/home.html"
  }
 ]
}
```
