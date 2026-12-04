# F2 wave 2 QA QA4 regression (default text output)

Head: dd3737935869143a51d952887dd8d7ab70f5caad
Fixtures (synthetic):
- book.txt: the cat the dog the cat the the
- twelve.txt: a b c d e f g h i j k l a
- empty.txt: (empty)
Command form: `bun src/cli.ts FILE ...` from the repository root, shown as `wordtally`; fixture paths shortened to their file names.

```
$ wordtally book.txt --top 2
stdout: the 5
cat 2
stderr: 
exit: 0
check PASS: text mode prints "the 5" and "cat 2" lines
$ wordtally twelve.txt
stdout: a 2
b 1
c 1
d 1
e 1
f 1
g 1
h 1
i 1
j 1
stderr: 
exit: 0
check PASS: text mode default --top prints 10 lines, a 2 first
$ wordtally empty.txt
stdout: 
stderr: 
exit: 0
check PASS: text mode on an empty file prints nothing and exits 0
```

Verdict: PASS
