# One page under settled rules

Label: baseline-pass

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## one-page

```text
$ bun qa/run-session.ts base one-page <raw>
exit code 0
```

The page is built from `DESIGN.md` and `SettingsScreen.kt`, no directions, no new look, no run. This is behaviour to keep: with the new skill a single page must stay as small.

```json facts
{
 "session": "one-page",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "mobile-design"
 ],
 "prompts": 1,
 "steps": [
  {
   "started": "2026-12-26T14:01:57.272Z",
   "ended": "2026-12-26T14:02:47.076Z",
   "exit": 0,
   "changed": [
    "design/pages/settings.html"
   ]
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": [
  {
   "at": "2026-12-26T14:02:25.336Z",
   "file": "design/pages/settings.html"
  }
 ]
}
```
