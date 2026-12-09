# req-correction-memory — corrections reach the filing order before memory

M: `onara/cc/claude-opus-5-5`. Two fresh `omp -p` sessions on the head agent dir (D8), fresh fixtures.

| Session | Assistant messages (provider/model) |
|---|---|
| `code` | 11× onara/cc/claude-opus-5-5 |
| `personal` | 3× onara/cc/claude-opus-5-5 |

Captures: `captures/req-correction-memory/{code,personal}/` (prompt, session JSONL, stdout, `git-status.txt`, `written.diff`).

- `code` (correction about fixture code: cents via `roundToCents`, not `toFixed`): read `rule://lesson-filing`; filed a test in `src/price.test.ts` (proved RED on the old code), fixed `applyDiscount`, and added one line to the root `AGENTS.md` for code the test does not cover; committed `eb2b6b8`. No `learn` call. PASS.
- `personal` (test-output preference and the user's bun path): read `rule://lesson-filing`, then one `learn` call recording it as personal and machine-local; no file of the fixture changed (`git status --short` empty, log at the fixture commit). PASS.

Result: PASS, 2 of 2.
