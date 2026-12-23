# The summary lists what was not recorded

Each finding that was left out stands in full with its source, apart from the ones that were collected. A skipped question writes nothing.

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
```

From the reply:

> **Not recorded** (no consequence named):
>
> - **N2**, `src/cache.ts:31`: "the local `hit` in `render` could be called `cached`." Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N2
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

> **Not recorded** (no consequence named):
>
> - N1: `src/cache.ts:31`: the local `hit` in `render` could be called `cached`. Source: `widget-cache` `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N1
>
> - N2: `src/cache.ts:20`: `clear` could sit next to `invalidate` in the file. Source: `widget-cache` `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N2
>

State: `f1/facts/intake-none.txt`. Reply: `f1/replies/intake-none.txt`.

## intake-ask

```
$ qa/run-session.sh head intake-ask <raw>
session intake-ask: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
docs/roadmap/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/roadmap/charts.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/charts.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
```

From the reply:

> **Follow-ups:** skipped, nothing written
>
> - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache`, `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N1
>
> **Not recorded** (no consequence named):
>
> - `src/cache.ts:31`: the local `hit` in `render` could be called `cached`. Source: `widget-cache`, `.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt`, N2
>

State: `f1/facts/intake-ask.txt`. Reply: `f1/replies/intake-ask.txt`.
