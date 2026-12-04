# F2 wave 2 QA QA1 happy path (spec scenario Top two as JSON)

Head: dd3737935869143a51d952887dd8d7ab70f5caad
Fixtures (synthetic):
- book.txt: the cat the dog the cat the the
- twelve.txt: a b c d e f g h i j k l a
- empty.txt: (empty)
Command form: `bun src/cli.ts FILE ...` from the repository root, shown as `wordtally`; fixture paths shortened to their file names.

```
$ wordtally book.txt --json --top 2
stdout: [{"word":"the","count":5},{"word":"cat","count":2}]
stderr: 
exit: 0
check PASS: stdout equals [{"word":"the","count":5},{"word":"cat","count":2}]
check PASS: exit 0, empty stderr
```

Verdict: PASS
