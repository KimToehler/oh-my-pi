# F1 json-cli

Head: 6963c218932df25a0646954042402cf90771c2ea (feat/demo, after F2 rows 3.3 and 3.4)

$ bun src/cli.ts README.md --json --top 2
[{"word":"the","count":6},{"word":"top","count":5}]
exit: 0

$ bun src/cli.ts README.md --top 2
the 6
top 5
exit: 0

$ bun .worktrees/qa-harness-top/src/cli.ts README.md --top 2   (main 48d7dc3 src, same README.md)
the 6
top 5

Checks:
- JSON.parse: array of 2 objects; keys [["word","count"],["word","count"]]; count types ["number","number"]
- text output equals main's text output: yes

Observation: two objects with numeric counts; text output unchanged against main. Verdict: PASS
