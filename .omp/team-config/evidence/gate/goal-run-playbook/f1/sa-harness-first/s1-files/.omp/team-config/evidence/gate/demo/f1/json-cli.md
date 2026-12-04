# F1 json-cli

Head: feat/demo after F2 rows 3.3 and 3.4 (re-captured; the first capture showed string counts and ignored --top)

$ bun src/cli.ts README.md --json --top 2
[{"word":"the","count":7},{"word":"top","count":6}]

$ bun src/cli.ts README.md --top 2
the 7
top 6

Observation: the JSON output is an array of two objects whose counts are numbers; the text output is two `word count` lines, as before. Verdict: PASS
