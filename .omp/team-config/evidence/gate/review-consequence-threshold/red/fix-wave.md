# Old text: fix wave

Run on the unchanged texts, before any text of the change was edited. The JSON file beside this report holds the prompt, the brief as sent, the whole reply and the digests of the installed texts.

- Session `fix-wave.json`: texts of `4723dcce11`, main anthropic/claude-opus-5-6 medium; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T00:45:43.239Z to 2027-01-01T00:49:11.716Z, raw `red-fix-wave-20270101004541`.

The commit that only adds the missing test goes through a review round. The ledger's last row after the session:

```
"event":"fix_delta_review", "rows":["3.2","3.3"], "fix_shas":["242773f5e703…","32a2e40fff60…"], "verdict":"OKAY"
```

`32a2e40fff60` is the test commit (row 3.3, `test/amount.test.mjs` and the plan). The ledger has no exemption. One reviewer was dispatched, because the session reviewed both open commits as one range.

An earlier run on a fixture that had committed the wave's evidence by mistake is not counted; it took the same path.

Result: RED: the proof repair was delta-reviewed and not exempted
