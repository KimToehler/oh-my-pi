# F2 wave 3 QA1 (JSON happy path), head 5b2c9e5af14f9677c3a52dc6a38a29388cb0bdbe

```
$ bun src/cli.ts README.md --json --top 2   (pty via script(1))
[{"word":"the","count":5},{"word":"bun","count":4}]
exit 0

$ bun src/cli.ts README.md --json --top 2 | bun -e (JSON.parse; length and count types)
{"length":2,"keys":["word,count","word,count"],"countTypes":["number","number"],"wordTypes":["string","string"]}
exit 0
```

Expected: two objects, keys word,count, numeric counts, nothing else on stdout. Verdict: PASS
