import { expect, test } from "bun:test";
import { main } from "../src/cli";
import { formatJson } from "../src/format";

test("formats entries as word/count objects", () => {
	expect(formatJson([["the", 5], ["cat", 2]])).toBe('[{"word":"the","count":5},{"word":"cat","count":2}]');
});

test("main --json honours --top", async () => {
	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-${process.pid}.txt`;
	await Bun.write(file, "the cat the dog the cat");
	expect(JSON.parse(await main([file, "--json", "--top", "2"]))).toEqual([
		{ word: "the", count: 3 },
		{ word: "cat", count: 2 },
	]);
});
