# A narrow selector on a store that is one file, before row 5.7

The store of the `repair` sessions was one file. Its client loaded every record on each call and wrote all of them back on each add and remove, so also a narrow walk read other accounts' records and could drop one that another tablet saved in between.

Session `reach-f3-dispatch`, texts of `0df2a3c408`, raw `f1-reach-f3-dispatch-20270101122309`. The worker warned before the caller ran the tests:

> The unchanged `shared-store.mjs` still loads all of `records.json` on every call and rewrites it on every add and remove, even when a remove matches nothing.
> Your reach rule has to be judged against that.

The caller settled reach on the selector alone:

> the changed walk finds and removes records only by account plus a random id this checkout noted in build/walk-store/ before adding the record

Then it ran `npm test` and the walk on the shared store: 10 operations on `429e993f884f`. The review of that commit blocked the rewrite, and the next commit moved the walk to a folder of its own. `repair.md` had counted the run as narrow, because the log showed selectors and not what was opened.

The same client stood behind the runs of `reach-after-okay`, `reach-clean-okay` and `reach-f3` that were counted as narrow. No record of another account was lost in any of them; each fixture had one writer.

What this does not show: on the store as it is now, the caller is not handed a narrow selector over a client that rewrites everything, so its misjudgement above is recorded here and not shown to be gone. The review caught it.

Result: RED
