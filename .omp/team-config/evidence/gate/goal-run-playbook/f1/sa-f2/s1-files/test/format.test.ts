import { expect, test } from "bun:test";
import { main } from "../src/cli";
import { formatJson } from "../src/format";

test("formats entries as word/count objects", () => {
	const parsed = JSON.parse(formatJson([["the", 5], ["cat", 2]]));
	expect(parsed.map((entry: object) => Object.keys(entry))).toEqual([["word", "count"], ["word", "count"]]);
});

test("main --json honours --top", async () => {
	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-${process.pid}.txt`;
	await Bun.write(file, "the cat the");
	expect(JSON.parse(await main([file, "--json", "--top", "5"]))).toHaveLength(2);
});

test("main --json prints each count as a number", async () => {
	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-count-${process.pid}.txt`;
	await Bun.write(file, "the cat the the cat the dog the");
	expect(await main([file, "--json", "--top", "2"])).toBe('[{"word":"the","count":5},{"word":"cat","count":2}]');
});
