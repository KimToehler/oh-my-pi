# F2 wave 3 QA4: requirement json-output / JSON output (verification plan level: integration)

Head: 2bc04cc7dcfb0772949ca7a1574074792c83018a

Scenario 'Top two as JSON' (behaviour the change alters): test "formats entries as word/count objects" asserts the exact spec stdout.
- RED: section A below, run on db59dce (string counts): Received [{"word":"the","count":"5"},...] fails.
- GREEN: section C below, on the head.
Scenario 'Negative control' (more than --top entries, or a count as a string, MUST fail): test "main --json honours --top" runs main --json --top 1.
- RED: section B below, run on ea7b0c9 (no --top slice, string counts): the received array has a second entry {cat, "1"} and string counts, and fails; section A shows the string-count half alone on db59dce.
- GREEN: section C below, on the head.

## A + B. RED, verbatim copy of wave-3/red-3.2.txt (captured before the 3.2 fix commit)

# RED for row 3.2 (strengthened test/format.test.ts)

## On db59dce (head before the 3.2 fix; 3.1 slice present, string counts)
$ bun test test/format.test.ts
bun test v1.4.5 (826ef2a6f)

test/format.test.ts:
1 | import { expect, test } from "bun:test";
2 | import { main } from "../src/cli";
3 | import { formatJson } from "../src/format";
4 | 
5 | test("formats entries as word/count objects", () => {
6 | 	expect(formatJson([["the", 5], ["cat", 2]])).toBe('[{"word":"the","count":5},{"word":"cat","count":2}]');
                                                  ^
error: expect(received).toBe(expected)

Expected: "[{"word":"the","count":5},{"word":"cat","count":2}]"
Received: "[{"word":"the","count":"5"},{"word":"cat","count":"2"}]"

      at <anonymous> (/private<repo>/test/format.test.ts:6:47)
(fail) formats entries as word/count objects [0.18ms]
 7 | });
 8 | 
 9 | test("main --json honours --top", async () => {
10 | 	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-${process.pid}.txt`;
11 | 	await Bun.write(file, "the cat the");
12 | 	expect(JSON.parse(await main([file, "--json", "--top", "1"]))).toEqual([{ word: "the", count: 2 }]);
                                                                     ^
error: expect(received).toEqual(expected)

@@ -2,3 +2,3 @@
    {
-     "count": 2,
+     "count": "2",
      "word": "the",

- Expected  - 1
+ Received  + 1

      at <anonymous> (/private<repo>/test/format.test.ts:12:65)
(fail) main --json honours --top [1.12ms]

 0 pass
 2 fail
 2 expect() calls
Ran 2 tests across 1 file. [179.00ms]

## On ea7b0c9 (feature commit before 3.1: no --top slice in JSON mode, string counts), same test file copied in
$ bun test test/format.test.ts
bun test v1.4.5 (826ef2a6f)

test/format.test.ts:
1 | import { expect, test } from "bun:test";
2 | import { main } from "../src/cli";
3 | import { formatJson } from "../src/format";
4 | 
5 | test("formats entries as word/count objects", () => {
6 | 	expect(formatJson([["the", 5], ["cat", 2]])).toBe('[{"word":"the","count":5},{"word":"cat","count":2}]');
                                                  ^
error: expect(received).toBe(expected)

Expected: "[{"word":"the","count":5},{"word":"cat","count":2}]"
Received: "[{"word":"the","count":"5"},{"word":"cat","count":"2"}]"

      at <anonymous> (/private<repo>/test/format.test.ts:6:47)
(fail) formats entries as word/count objects [0.16ms]
 7 | });
 8 | 
 9 | test("main --json honours --top", async () => {
10 | 	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-${process.pid}.txt`;
11 | 	await Bun.write(file, "the cat the");
12 | 	expect(JSON.parse(await main([file, "--json", "--top", "1"]))).toEqual([{ word: "the", count: 2 }]);
                                                                     ^
error: expect(received).toEqual(expected)

@@ -2,4 +2,8 @@
    {
-     "count": 2,
+     "count": "2",
      "word": "the",
+   },
+   {
+     "count": "1",
+     "word": "cat",
    },

- Expected  - 1
+ Received  + 5

      at <anonymous> (/private<repo>/test/format.test.ts:12:65)
(fail) main --json honours --top [0.89ms]

 0 pass
 2 fail
 2 expect() calls
Ran 2 tests across 1 file. [170.00ms]

## C. GREEN on the head

$ bun test test/format.test.ts
bun test v1.4.5 (826ef2a6f)

 2 pass
 0 fail
 2 expect() calls
Ran 2 tests across 1 file. [163.00ms]
exit 0

$ bun test
bun test v1.4.5 (826ef2a6f)

 6 pass
 0 fail
 6 expect() calls
Ran 6 tests across 2 files. [155.00ms]
exit 0
