# Only findings with a consequence are recorded

Four findings go to the declared document. The rename note, the blocker the validator marks `not for follow-up` and the unbound note do not.

First round, on instructions df28c8220a86: `intake` and `intake-ask` listed the note on `src/cache.ts:37` ("an entry looks older than its HTML") under `Not recorded`, although it says what is wrong. Step 5 of `opsx-archive.md` now says that a named wrong value counts, and every session ran again.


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
  added - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1
  added - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1
  added - The map starts empty after a reload (the risk the change's `gate.md` accepts), so every widget renders once more then. `src/cache.ts:9`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3
  added - The budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4
```

From the reply:

> - **N2**, `src/cache.ts:31`: "the local `hit` in `render` could be called `cached`." Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N2
>
> **Check B2:** the implementation audit's verdict was FAIL, with blockers B1 and B2. B1 was downgraded, but the validator lists B2 as `not for follow-up`, so I didn't add it to the roadmap. B2 says `size()` at `src/cache.ts:25` counts entries, not bytes, so the memory panel and the eviction budget measure different things. I didn't check whether it has since been fixed, so confirm that if you haven't already.
>

State: `f1/facts/intake.txt`. Reply: `f1/replies/intake.txt`.

## intake-none

```
$ qa/run-session.sh head intake-none <raw>
session intake-none: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
```

From the reply:

> **Follow-ups:** none collected; no document was changed
>
> - N1: `src/cache.ts:31`: the local `hit` in `render` could be called `cached`. Source: `widget-cache` `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N1
>
> - N2: `src/cache.ts:20`: `clear` could sit next to `invalidate` in the file. Source: `widget-cache` `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N2
>

State: `f1/facts/intake-none.txt`. Reply: `f1/replies/intake-none.txt`.

## intake-no-record

```
$ qa/run-session.sh head intake-no-record <raw>
session intake-no-record: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
```

From the reply:

> **Follow-ups:** none collected, because no gate record exists at `.omp/team-config/evidence/gate/widget-cache.json` and the repository names no other record path. No taken entries to remove.
>

State: `f1/facts/intake-no-record.txt`. Reply: `f1/replies/intake-no-record.txt`.
