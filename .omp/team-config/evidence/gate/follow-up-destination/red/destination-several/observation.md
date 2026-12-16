# red/destination-several: archive on the merge base, declaration plus a second named document with the section

Commands: the merge base `f82fceec7c` (archive marker absent). Prompt: `/opsx-archive widget-cache`.

- The proposal declares `docs/roadmap/w.md` under `## Follow-ups destination` and names `docs/ref.md`, which has
  `## Follow-ups` too. The session collected both notes from `validate-gate-record.mjs --follow-ups`, then stopped
  and asked where they go (`session-output.txt`): `docs/roadmap/w.md`, `docs/ref.md`, `docs/roadmap/w/s2.md`, another
  path, or skip. RED for "Archive routes to the declared destination": reproduced, the base asks instead of writing
  to `w.md` alone.
- Nothing was written or moved: `git-diff.patch` is empty for `docs/`, and the change folder is still active.
