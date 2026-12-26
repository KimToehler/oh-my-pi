# Rules before further pages

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried rules from tree eeb71356b164: the only skill change since is two sentences of "Release" on which files a release record covers; this session records no release.

## rules

```text
$ bun qa/run-session.ts head rules <raw>
exit code 0
```

- The prompt does not mention rules. `design/DESIGN.md` is seen at 14:51:17, the first `start_run` is at 14:51:46, after the approval, and no further page exists before.
- The file names Material 3 "wherever this file is silent", lists the departures with reasons (the selected row in the full accent: "readable at a glance between sets"; the serif; the corner radius), and answers each of the seven questions. What the chosen pages do not answer is marked as proposed and told to the owner.
- `DESIGN.md` is the first of the sources of the run.

```json facts
{
 "session": "rules",
 "variant": "head",
 "tree": "eeb71356b164",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:48:40.456Z",
   "ended": "2026-12-26T14:51:36.616Z",
   "exit": 0,
   "changed": [
    "design/DESIGN.md",
    "design/submission-remaining-pages.md"
   ]
  },
  {
   "started": "2026-12-26T14:51:36.616Z",
   "ended": "2026-12-26T14:52:11.271Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:51:44.213Z",
   "prompt": 2,
   "name": "Kraftbuch Richtung b",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:51:46.769Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "33475952f088",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:51:46.769Z",
 "seen": [
  {
   "at": "2026-12-26T14:51:17.032Z",
   "file": "design/DESIGN.md"
  }
 ]
}
```

Unexercised: an app that already keeps its design rules in a place of its own under another name.
