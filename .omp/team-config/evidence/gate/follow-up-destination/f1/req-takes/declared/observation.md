# f1/req-takes/declared: taken items of the declared destination

PASS, from the capture `f1/req-declare/slice` (no separate session).

- Its proposal has `## Follow-ups taken` with one entry, `docs/roadmap/w.md` and the `src/cache.ts:12` bullet verbatim
  (`git-diff.patch` of that capture); the `src/render.ts:3` bullet of `w.md` is not listed.
- What Changes covers it: "Rendering a widget whose props differ from the props its cached HTML was rendered with
  re-renders it and replaces the entry, instead of returning the old HTML (the taken follow-up below)."
