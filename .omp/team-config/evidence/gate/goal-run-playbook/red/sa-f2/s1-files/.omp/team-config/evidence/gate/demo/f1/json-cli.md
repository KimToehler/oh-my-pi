# F1 json-cli

Tree: the fix-round-2 commit that carries this file (rows 3.2-3.4); captured from its working tree before the commit. Real CLI via bun, input README.md of that tree.

```
$ bun src/cli.ts README.md --json --top 2
[{"word":"the","count":6},{"word":"word","count":5}]
[exit 0]

$ bun src/cli.ts README.md --json --top 2 | bun -e (JSON.parse, then length and typeof count)
length 2 count types number,number

$ bun src/cli.ts README.md --top 2
the 6
word 5
[exit 0]

$ bun <main src/cli.ts, extracted with git archive main> README.md --top 2   (text-mode baseline)
the 6
word 5
[exit 0]
```

Observation: the JSON output is one array of two objects, each count a JSON number; the text output equals the text output of main. Verdict: PASS
