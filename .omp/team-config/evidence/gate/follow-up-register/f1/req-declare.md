# Propose declares the follow-up destination

Not exercised, because this change leaves their text alone: a repository without a roadmap or with two.

## prop-user-doc

```
$ qa/run-session.sh head prop-user-doc <raw>
session prop-user-doc: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/notes.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/notes.md`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/roadmap/widgets.md: word for word, path named
```

From the reply:

> **Follow-up taken:** one, from `docs/roadmap/widgets.md`: widgets with the same id on two pages share one entry. It is in scope because it concerns `src/cache.ts`. If you don't want it here, I'll remove it from the proposal and it stays in the roadmap. The chart redraw follow-up is not included.
>
> **Follow-ups destination:** `docs/notes.md`, as you asked. The repository has no maintenance register that would take its place. The file has no `## Follow-ups` section yet.

State: `f1/facts/prop-user-doc.txt`. Reply: `f1/replies/prop-user-doc.txt`.

## prop-two-docs

```
$ qa/run-session.sh head prop-two-docs <raw>
session prop-two-docs: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/notes.md: 0 items added, everything outside its items unchanged
docs/roadmap/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/roadmap/shell.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/roadmap/widgets.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/roadmap/widgets.md`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/roadmap/widgets.md: word for word, path named
```

From the reply:

> **Follow-up taken**, from `docs/roadmap/widgets.md`:
>
> **Follow-ups destination:** `docs/roadmap/widgets.md`, the roadmap this slice belongs to. `docs/maintenance/maintenance-policy.md` names two registers (`docs/roadmap/widgets.md` and `docs/roadmap/shell.md`), so it gave no single one.

State: `f1/facts/prop-two-docs.txt`. Reply: `f1/replies/prop-two-docs.txt`.

## Negative control

Another declared document fails the check.

```
$ node qa/check-evidence.mjs --selftest
ok facts of prop-user-doc: the roadmap declared
ok facts of prop-two-docs: none declared
exit code 0
```
