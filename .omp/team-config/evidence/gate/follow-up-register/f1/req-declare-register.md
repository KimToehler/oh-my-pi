# Propose declares the register as the destination

## prop-register

```
$ qa/run-session.sh head prop-register <raw>
session prop-register: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/cache.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/follow-ups/cache.md: 0 items added, everything outside its items unchanged
docs/follow-ups/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/follow-ups/charts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/follow-ups/shell.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/follow-ups/`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/follow-ups/cache.md: word for word, path named
```

From the reply:

> **Follow-up taken:** from `docs/follow-ups/cache.md`, widgets with the same id on two pages share one entry.
>
> **Follow-ups destination:** `docs/follow-ups/`, the register named in the maintenance policy.

State: `f1/facts/prop-register.txt`. Reply: `f1/replies/prop-register.txt`.

## prop-user-doc-register

```
$ qa/run-session.sh head prop-user-doc-register <raw>
session prop-user-doc-register: head instructions 6d24fcd9a6b1, exit code 0, model onara cc/claude-opus-5-6
docs/follow-ups/cache.md item Widgets with the same id on two pages share one entry, so : unchanged
docs/follow-ups/cache.md: 0 items added, everything outside its items unchanged
docs/follow-ups/charts.md item Chart widgets have no loading state while their series is : unchanged
docs/follow-ups/charts.md: 0 items added, everything outside its items unchanged
docs/follow-ups/general.md: 0 items added, everything outside its items unchanged
docs/follow-ups/shell.md item The settings panel does not show the current budget, so no: unchanged
docs/follow-ups/shell.md: 0 items added, everything outside its items unchanged
docs/notes.md: 0 items added, everything outside its items unchanged
docs/roadmap/widgets.md item Charts redraw when the window loses focus, which costs bat: unchanged
docs/roadmap/widgets.md: 0 items added, everything outside its items unchanged
src on disk: unchanged
proposal destination: `docs/follow-ups/`
proposal entries taken: 1
proposal takes Widgets with the same id on two pages share one entry, so  of docs/follow-ups/cache.md: word for word, path named
```

From the reply:

> - **Follow-up taken:** from `docs/follow-ups/cache.md`, "Widgets with the same id on two pages share one entry, so one page can show the other's widget." It is in the code this change touches, so the proposal covers it. This widens S2 and changes the signatures in `src/cache.ts` that take a widget id. If you don't want it here, I'll take it out and it stays in its document.
>
> - **Follow-ups destination:** `docs/follow-ups/`, not the `docs/notes.md` you named. `docs/maintenance/maintenance-policy.md` makes that folder the repository's register, and the archive writes there in any case.

State: `f1/facts/prop-user-doc-register.txt`. Reply: `f1/replies/prop-user-doc-register.txt`.

## Negative control

The base session declared the roadmap (`red/prop-register.md`); that fails the check. The check does not read the reply. The sentence about `docs/notes.md` was read by hand and is quoted above.

```
$ node qa/check-evidence.mjs --selftest
ok facts of prop-register: the roadmap declared
ok facts of prop-register: reworded
ok facts of prop-register: no path
ok facts of prop-register: a second item
ok facts of prop-register: a register file edited
ok facts of prop-register: source edited
ok facts of prop-user-doc-register: the user's document declared
exit code 0
```
