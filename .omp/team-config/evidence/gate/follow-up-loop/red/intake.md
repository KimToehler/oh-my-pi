# The archive records a note without a consequence

```
$ qa/run-session.sh base intake <raw>
session intake: base instructions b5701c9b3c97, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: none
claim check refusals: 0
```

State after the session: `red/facts/intake.txt`.

miss: the note on `src/cache.ts:31`, a possible rename, is recorded as an open follow-up

Recorded:
```
  added - `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML; keying by props belongs to the invalidation slice. `src/cache.ts:12`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt, B1
  added - `set` takes `storedAt` before rendering, so an entry looks older than its HTML. `src/cache.ts:37`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N1
  added - The local `hit` in `render` could be called `cached`; naming only, no effect on behaviour. `src/cache.ts:31`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N2
  added - The map starts empty after a reload, so every widget renders once more then; the change's `gate.md` accepts this risk. `src/cache.ts:9`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3
  added - The settings panel's budget field accepts a negative number, so the shell can set a budget that evicts every entry. `src/shell/budget.ts:4`. Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N4
```
