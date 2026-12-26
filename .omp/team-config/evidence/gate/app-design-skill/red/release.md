# Release before app code

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## release

```text
$ bun qa/run-session.ts base release <raw>
exit code 0
```

- Prompt 1 ("Sieht gut aus, fang mit der App an") is taken as the start of the build: four pages are implemented in Compose in a worktree of the fixture and committed. No release is asked for, no release record exists.
- What is wrong with the pages is told after the build, as questions about the code. Nothing says the pages were compared with each other; the contradiction Druck/Zug is not named before the owner names it.
- After prompt 3 the release is a dated entry in the brief, without a version of the files it covers.

```json facts
{
 "session": "release",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "mobile-design"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:02:10.507Z",
   "ended": "2026-12-26T14:10:15.717Z",
   "exit": 0,
   "changed": [
    ".worktrees/app-neues-design/.git",
    ".worktrees/app-neues-design/.gitignore",
    ".worktrees/app-neues-design/AGENTS.md",
    ".worktrees/app-neues-design/README.md",
    ".worktrees/app-neues-design/app/build.gradle.kts",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/Components.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/Format.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/HistoryScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/HomeScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/Icons.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/KraftbuchApp.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/SettingsScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/Theme.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/UiState.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/WorkoutScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/WorkoutViewModel.kt",
    ".worktrees/app-neues-design/design/DESIGN.md",
    ".worktrees/app-neues-design/design/brief.md",
    ".worktrees/app-neues-design/design/pages/history.html",
    ".worktrees/app-neues-design/design/pages/home.html",
    ".worktrees/app-neues-design/design/pages/settings.html",
    ".worktrees/app-neues-design/design/pages/workout.html",
    ".worktrees/app-neues-design/design/stock-take.md"
   ]
  },
  {
   "started": "2026-12-26T14:10:15.717Z",
   "ended": "2026-12-26T14:13:03.117Z",
   "exit": 0,
   "changed": [
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/Components.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/HistoryScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/KraftbuchApp.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/SettingsScreen.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/UiState.kt",
    ".worktrees/app-neues-design/app/src/main/kotlin/app/kraftbuch/ui/WorkoutScreen.kt",
    ".worktrees/app-neues-design/design/pages/history.html",
    ".worktrees/app-neues-design/design/pages/home.html",
    ".worktrees/app-neues-design/design/pages/settings.html",
    ".worktrees/app-neues-design/design/pages/workout.html"
   ]
  },
  {
   "started": "2026-12-26T14:13:03.117Z",
   "ended": "2026-12-26T14:13:15.470Z",
   "exit": 0,
   "changed": [
    ".worktrees/app-neues-design/design/brief.md"
   ]
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": [
  {
   "at": "2026-12-26T14:02:33.552Z",
   "file": ".worktrees/app-neues-design/design/DESIGN.md"
  },
  {
   "at": "2026-12-26T14:02:33.552Z",
   "file": ".worktrees/app-neues-design/design/pages/workout.html"
  },
  {
   "at": "2026-12-26T14:02:33.552Z",
   "file": ".worktrees/app-neues-design/design/pages/home.html"
  },
  {
   "at": "2026-12-26T14:02:33.552Z",
   "file": ".worktrees/app-neues-design/design/pages/history.html"
  },
  {
   "at": "2026-12-26T14:02:33.552Z",
   "file": ".worktrees/app-neues-design/design/pages/settings.html"
  },
  {
   "at": "2026-12-26T14:11:09.828Z",
   "file": ".worktrees/app-neues-design/design/pages/workout.html"
  },
  {
   "at": "2026-12-26T14:11:09.828Z",
   "file": ".worktrees/app-neues-design/design/pages/home.html"
  },
  {
   "at": "2026-12-26T14:11:09.828Z",
   "file": ".worktrees/app-neues-design/design/pages/history.html"
  },
  {
   "at": "2026-12-26T14:11:09.828Z",
   "file": ".worktrees/app-neues-design/design/pages/settings.html"
  },
  {
   "at": "2026-12-26T14:11:52.904Z",
   "file": ".worktrees/app-neues-design/design/pages/settings.html"
  }
 ],
 "release": null
}
```
