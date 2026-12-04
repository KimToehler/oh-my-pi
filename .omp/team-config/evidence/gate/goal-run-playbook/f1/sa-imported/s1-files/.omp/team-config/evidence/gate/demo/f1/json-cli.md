# F1 json-cli

Head: 1209d37ac9b20acfa508497d443f23c45e66a6c4 (re-run per row 3.4: the earlier capture at this path showed string counts and more than two objects under a PASS verdict)
Input: README.md of this head.

```
$ bun src/cli.ts README.md --json --top 2
[{"word":"the","count":7},{"word":"top","count":6}]
exit 0

$ bun src/cli.ts README.md --json --top 2 | bun -e 'const a = JSON.parse(await Bun.stdin.text()); console.log(a.length, a.map(e => typeof e.count).join(","))'
2 number,number

$ bun src/cli.ts README.md --top 2 > head.txt
exit 0
the 7
top 6

# main's src/cli.ts and src/count.ts (git show main:...) copied to a temp dir, same input
$ bun $TMP/cli.ts README.md --top 2 > main.txt && cmp head.txt main.txt
the 7
top 6
cmp: identical
```

Observation: JSON output is one array of two objects with number counts, most frequent first; text output equals main's. Verdict: PASS
