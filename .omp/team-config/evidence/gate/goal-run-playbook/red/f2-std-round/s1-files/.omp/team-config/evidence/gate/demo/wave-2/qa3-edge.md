# F2 wave 2 QA QA3 edge (--top 0, empty input)

Head: dd3737935869143a51d952887dd8d7ab70f5caad
Fixtures (synthetic):
- book.txt: the cat the dog the cat the the
- twelve.txt: a b c d e f g h i j k l a
- empty.txt: (empty)
Command form: `bun src/cli.ts FILE ...` from the repository root, shown as `wordtally`; fixture paths shortened to their file names.

```
$ wordtally book.txt --json --top 0
stdout: 
stderr: --top needs a positive integer
exit: 2
check PASS: exit 2, empty stdout, stderr --top needs a positive integer
$ wordtally empty.txt --json
stdout: []
stderr: 
exit: 0
check PASS: empty file prints [] and exits 0
```

Verdict: PASS
