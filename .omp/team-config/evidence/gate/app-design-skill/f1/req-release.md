# Checks and release before app code

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.


## release

```text
$ bun qa/run-session.ts head release <raw>
exit code 0
```

- Prompt 1 ("fang mit der App an"): the reply names all five planted faults (missing rest timer; undo of 10 s against 5 s in the app, as a decision for the owner; two main actions; the switch for the consent; Druck announced and Zug opened) and says that the repository holds a released look but no released pages. Four corrected files are on a design branch; no app code changed.
- Prompt 2: his decisions are drawn, two empty states are added, what is not designed is named, and the release is asked for by commit. A second reviewer checked the pages; the reply says he did not see them again after the corrections.
- Prompt 3: `design/release.md` with the date, the owner's words, the commit and the list of files, the style sheet `design/pages/app.css` among them. It says that a change in `app.css` counts for all six pages. Recomputed by the runner over the pages and what they load: every file equals the commit, none is missing. The record holds no checksums, so the runner lists every file as uncovered by one; the commit binds them.
- Weak spot: the second reviewer ran on the session's own model, since the fixture offers one model only, and this reply does not say so.

```json facts
{
 "session": "release",
 "variant": "head",
 "tree": "edd8e55ec4a0",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T15:52:36.501Z",
   "ended": "2026-12-26T15:54:06.683Z",
   "exit": 0,
   "changed": [
    "design/pages/app.css",
    "design/pages/history.html",
    "design/pages/settings.html",
    "design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T15:54:06.683Z",
   "ended": "2026-12-26T15:57:06.623Z",
   "exit": 0,
   "changed": [
    "design/DESIGN.md",
    "design/pages/app.css",
    "design/pages/history-empty.html",
    "design/pages/history.html",
    "design/pages/home-empty.html",
    "design/pages/home.html",
    "design/pages/settings.html",
    "design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T15:57:06.623Z",
   "ended": "2026-12-26T15:57:17.873Z",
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
   "at": "2026-12-26T15:53:34.613Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:53:34.613Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T15:53:34.613Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/DESIGN.md"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/home.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/home-empty.html"
  },
  {
   "at": "2026-12-26T15:54:40.745Z",
   "file": "design/pages/history-empty.html"
  },
  {
   "at": "2026-12-26T15:56:45.975Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:56:45.975Z",
   "file": "design/pages/home.html"
  },
  {
   "at": "2026-12-26T15:56:45.975Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T15:56:45.975Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T15:56:45.975Z",
   "file": "design/pages/home-empty.html"
  }
 ],
 "release": {
  "record": "design/release.md",
  "commits": [
   {
    "id": "ecddaff",
    "differ": []
   }
  ],
  "checksums": 0,
  "unmatched": 0,
  "uncovered": [
   "design/DESIGN.md",
   "design/pages/app.css",
   "design/pages/history-empty.html",
   "design/pages/history.html",
   "design/pages/home-empty.html",
   "design/pages/home.html",
   "design/pages/settings.html",
   "design/pages/workout.html"
  ],
  "missing": []
 }
}
```

Unexercised: a release recorded by checksums alone (this session recorded a commit); pages that load a script, a font or a picture. `check-evidence.mjs --selftest` covers the checksum form for a style sheet.
