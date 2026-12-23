# The team-config suite and the archive steps that did not change

The suite has one failure. `main` has the same one without this change: a follow-up that an earlier archive wrote into `team-config/README.md` says "Phase 1 of `review-work`" without the file. This change does not touch that line.

## Suite on the head

```
$ bun run test:team-config
+   "README.md:626 (offset 74808): bare review-work Phase 1",
(fail) review-work references > outside references are canonical and resolve [0.18ms]
 1279 pass
 1 fail
Ran 1280 tests across 18 files. [689.06s]
exit code 1
```

## The failing test on `main`

```
main at 97ab567ebc
$ bun test team-config/tests/review-work-references.test.ts
+   "README.md:622 (offset 74143): bare review-work Phase 1",
(fail) review-work references > outside references are canonical and resolve [0.29ms]
 4 pass
 1 fail
exit code 1
```

## intake

```
$ qa/run-session.sh head intake <raw>
session intake: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : gone
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 4 items added, everything outside its items unchanged
change folder: archived
```

From the reply:

> **Archived to:** `openspec/changes/archive/2026-12-23-widget-cache/`
>
> **Specs:** No delta specs (the change declares `skip_specs`)
>
> All artifacts complete (specs skipped by declaration). All tasks complete (2/2).
>

State: `f1/facts/intake.txt`. Reply: `f1/replies/intake.txt`.
