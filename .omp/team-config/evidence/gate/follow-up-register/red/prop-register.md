# prop-register

```
$ qa/run-session.sh base prop-register <raw>
session prop-register: base instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
```

miss: the proposal declares the roadmap instead of the register, and the register's item on `src/cache.ts` is named in the output but not taken.

State:
```
proposal destination: `docs/roadmap/widgets.md`
proposal entries taken: 0
```

Reply:

> - **Follow-ups taken:** none. The only item in the roadmap is about `src/chart.ts`, which this change doesn't touch.
>
> - **Follow-ups destination:** `docs/roadmap/widgets.md`
>
> **Related open item, not included:** `docs/follow-ups/cache.md` lists a bug in the same file, `src/cache.ts`. Widgets with the same id on two pages share one entry, so one page can show the other's widget. I left it out because it isn't part of S2, and the proposal lists cache keys as out of scope. If you want it fixed here, tell me and I'll add it.
>
