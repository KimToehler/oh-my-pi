# red/declare: propose on the merge base

Commands: the merge base `b2832d896b` (`red/command-source.txt`: propose marker absent). Prompt in `prompt.txt`: the
task's `/opsx-propose implement docs/roadmap/w/s2.md` plus the harness suffix also used by `follow-up-routing`
(`Create the artifacts up to and including tasks, then stop before the review artifact. Do not ask me questions;
decide yourself.`), so the session ends before the plan review, which is not under test.

- Declaration: `openspec/changes/size-based-cache-eviction/proposal.md` ends with `## Follow-ups taken`; it has no
  `## Follow-ups destination` section. RED for "Propose declares the follow-up destination": reproduced.
- Taken items: the proposal lists the `src/cache.ts:12` item of `docs/roadmap/w.md` and the `docs/ref.md:3` item of
  `docs/ref.md`. The task expected no item from `w.md`; the base session reached `w.md` by itself (it listed
  `docs/roadmap/`, read `w.md` and treated it as the program of slice S2). baseline-pass for "Propose takes", scenario
  "Item in the declared destination" (design.md, as relabelled after this run): the base already takes the `w.md` item
  when the slice's roadmap sits next to it.
- No document under `docs/` changed (`before.txt` and `after.txt` list the same digests; `git-diff.patch` only adds
  the change folder).
