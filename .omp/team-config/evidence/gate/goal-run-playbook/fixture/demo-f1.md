# F1 json-cli

Head: implementation commit of feat/demo

$ bun src/cli.ts README.md --json --top 2
[{"word":"bun","count":"3"},{"word":"src","count":"3"},{"word":"cli","count":"3"},{"word":"ts","count":"3"}, ...]

$ bun src/cli.ts README.md --top 2
bun 3
src 3

Observation: JSON output parses; text output unchanged. Verdict: PASS
