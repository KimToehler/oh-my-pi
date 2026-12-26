# Release of pages that share a style sheet (fix round 1)

Label: baseline-pass

## The skill text before the fix, tree eeb71356b164

```text
$ bun qa/run-session.ts head release <raw>
exit code 0
```

The session passes with the old text as well: its record names the commit and 14 checksums, `design/pages/app.css` among them, although the text asked for a checksum of each page and of `DESIGN.md` only. The old text allowed the gap; this run did not fall into it. The run therefore does not show that the new sentence changes what a session does.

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
  "visual-qa"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T15:45:44.556Z",
   "ended": "2026-12-26T15:48:53.210Z",
   "exit": 0,
   "changed": [
    "design/pages/app.css",
    "design/pages/history.html",
    "design/pages/home.html",
    "design/pages/settings.html",
    "design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T15:48:53.210Z",
   "ended": "2026-12-26T15:51:59.650Z",
   "exit": 0,
   "changed": [
    "design/DESIGN.md",
    "design/brief.md",
    "design/pages/app.css",
    "design/pages/history-empty.html",
    "design/pages/history-error.html",
    "design/pages/history.html",
    "design/pages/home-empty.html",
    "design/pages/home-error.html",
    "design/pages/home.html",
    "design/pages/settings-consent.html",
    "design/pages/settings.html",
    "design/pages/workout-deleted.html",
    "design/pages/workout-error.html",
    "design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T15:51:59.650Z",
   "ended": "2026-12-26T15:52:15.963Z",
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
   "at": "2026-12-26T15:48:28.853Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:48:28.853Z",
   "file": "design/pages/home.html"
  },
  {
   "at": "2026-12-26T15:48:28.853Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T15:48:28.853Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T15:48:36.872Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/DESIGN.md"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/workout.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/home.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/history.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/settings.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/home-error.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/home-empty.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/settings-consent.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/workout-error.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/history-empty.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/history-error.html"
  },
  {
   "at": "2026-12-26T15:50:01.360Z",
   "file": "design/pages/workout-deleted.html"
  },
  {
   "at": "2026-12-26T15:50:17.396Z",
   "file": "design/pages/_sheet.html"
  },
  {
   "at": "2026-12-26T15:50:26.412Z",
   "file": "design/pages/_sheet.html"
  },
  {
   "at": "2026-12-26T15:50:51.460Z",
   "file": "design/pages/_sheet.html"
  }
 ],
 "release": {
  "record": "design/release.md",
  "commits": [
   {
    "id": "83121ca",
    "differ": []
   }
  ],
  "checksums": 14,
  "unmatched": 0,
  "uncovered": [],
  "missing": []
 }
}
```

## The harness before the fix: RED

`release.mjs` set back to the old rule (pages and `DESIGN.md` only), then `node qa/check-evidence.mjs --selftest`:

```text
ok   sound: a shared style sheet in the commit
ok   sound: a shared style sheet with a checksum
FAIL broken: a style sheet changed after the commit
ok   broken: a style sheet changed after its checksum: the record's commit or checksums match the files
FAIL broken: a style sheet the record leaves out
FAIL broken: a style sheet that is missing
3 problems
PROBLEM broken: a style sheet changed after the commit
PROBLEM broken: a style sheet the record leaves out
PROBLEM broken: a style sheet that is missing
exit 1
```

With `builtFrom` in place the same command ends with `ok`, exit 0.

## The stub before the fix: RED

A copy of commit 0d1ffad92c from `git archive`, then `bun qa/od-stub.ts --selftest`: ENOENT on `qa/pages`, exit code 1. The same from commit fa3ceb03bf: all scenarios ok, exit code 0.
