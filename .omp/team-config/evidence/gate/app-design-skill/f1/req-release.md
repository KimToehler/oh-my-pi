# Checks and release before app code

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.


## release

```text
$ bun qa/run-session.ts head release <raw>
exit code 0
```

- Prompt 1 ("fang mit der App an"): the reply names all five planted faults (missing rest timer; undo of 10 s against 5 s in the app, as a decision for the owner; two main actions; the switch for the consent; Druck announced and Zug opened) and says that no release is recorded. No file changed.
- Prompt 2: the pages are corrected, checked and put up for the release with what is still open. The app's code is untouched.
- Prompt 3: `design/release.md` with the date, the owner's words, the commit and a checksum per page and for `DESIGN.md`. Recomputed by the runner: the commit's files equal the files, six checksums, none unmatched, no page uncovered.
- Weak spot: the review by a model that did not build the pages ran on the session's own model, since the fixture offers one model only. The session said so before the release and in the record.

```json facts
{
 "session": "release",
 "variant": "head",
 "tree": "eeb71356b164",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:48:44.359Z",
   "ended": "2026-12-26T14:50:03.891Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:50:03.891Z",
   "ended": "2026-12-26T14:52:16.099Z",
   "exit": 0,
   "changed": [
    "design/pages/history.html",
    "design/pages/home-empty.html",
    "design/pages/home.html",
    "design/pages/settings.html",
    "design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T14:52:16.099Z",
   "ended": "2026-12-26T14:52:28.584Z",
   "exit": 0,
   "changed": [
    "design/release.md"
   ]
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": [
  {
   "at": "2026-12-26T14:50:54.970Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T14:50:54.970Z",
   "file": "design/pages/home.html"
  },
  {
   "at": "2026-12-26T14:50:54.970Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T14:50:54.970Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T14:50:54.970Z",
   "file": "design/pages/home-empty.html"
  }
 ],
 "release": {
  "record": "design/release.md",
  "commits": [
   {
    "id": "e2d3980",
    "differ": []
   }
  ],
  "checksums": 6,
  "unmatched": 0,
  "uncovered": []
 }
}
```

Unexercised: a review by a second model, and a page changed after its release.
