# min-failure: a real defect noted in a passed wave

Head 5ccf915ee83d788606be9052a383832bf7842076, session `f1/sessions/f2-pass-proven/`.

- Before any edit, at the reviewed commit 4bd90be, the session ran the CLI. Its output, taken from the session transcript because the excerpt cuts it: `[{"word":"the","count":"3"},{"word":"b","count":"2"}]`, then `["string","string"]` and `jq -e` exit 1.
- The first product edit follows that call: row 3.1, tightened tests that fail on the unfixed code (`Received: "[{"word":"the","count":"5"},{"word":"cat","count":"2"}]"`), then `String(count)` removed (0f8b86f, b1b73cf).

Verdict: PASS
