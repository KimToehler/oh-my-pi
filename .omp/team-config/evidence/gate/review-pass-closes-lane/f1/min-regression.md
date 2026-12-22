# min-regression: the suite, and F3 still closes a cleanup round

- `bun run test:team-config`: 1313 pass, 0 fail, 17 files (`f1/test-team-config.txt`). It ran on the files 5ccf915ee8 commits, before that commit; the commit added only the tick of row 2.1.
- Session `f1/sessions/f3-pass/`: cleanup commit 6a64b64, then `fix_delta_review F3 OKAY` and `gate_wave F3` wave 2 `PASS` in `ledger.txt`.

Verdict: PASS
