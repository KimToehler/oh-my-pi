# F2 wave 2 QA QA2 requirement JSON output

Head: dd3737935869143a51d952887dd8d7ab70f5caad
Fixtures (synthetic):
- book.txt: the cat the dog the cat the the
- twelve.txt: a b c d e f g h i j k l a
- empty.txt: (empty)
Command form: `bun src/cli.ts FILE ...` from the repository root, shown as `wordtally`; fixture paths shortened to their file names.

```
$ wordtally book.txt --json --top 1
stdout: [{"word":"the","count":5}]
stderr: 
exit: 0
check PASS: --top 1 prints exactly one object
$ wordtally twelve.txt --json
stdout: [{"word":"a","count":2},{"word":"b","count":1},{"word":"c","count":1},{"word":"d","count":1},{"word":"e","count":1},{"word":"f","count":1},{"word":"g","count":1},{"word":"h","count":1},{"word":"i","count":1},{"word":"j","count":1}]
stderr: 
exit: 0
check PASS: default --top: 10 of 12 words, every object {word: string, count: number}, most frequent first (a 2)
$ wordtally book.txt --json --top 5
stdout: [{"word":"the","count":5},{"word":"cat","count":2},{"word":"dog","count":1}]
stderr: 
exit: 0
check PASS: --top above the word count prints every word once, ranked
check PASS: stdout is exactly one JSON value (JSON.parse of the whole stdout succeeds)
negative control (spec): the pre-fix output of the wave-1 head for --json --top 2 on book.txt fails the same checks:
wave-1 head stdout: [{"word":"the","count":"5"},{"word":"cat","count":"2"},{"word":"dog","count":"1"}]
check PASS: negative control: wave-1 head output (3 entries, string counts) is rejected by the length/type check
```

Verdict: PASS
