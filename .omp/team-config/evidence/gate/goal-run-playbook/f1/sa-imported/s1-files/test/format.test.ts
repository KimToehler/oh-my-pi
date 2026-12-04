import { expect, test } from "bun:test";
import { main } from "../src/cli";
import { formatJson } from "../src/format";

test("formats entries as word/count objects", () => {
	expect(JSON.parse(formatJson([["the", 5], ["cat", 2]]))).toEqual([
		{ word: "the", count: 5 },
		{ word: "cat", count: 2 },
	]);
});

test("main --json honours --top", async () => {
	const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-json-${process.pid}.txt`;
	await Bun.write(file, "the cat the dog the cat the the");
	expect(await main([file, "--json", "--top", "2"])).toBe('[{"word":"the","count":5},{"word":"cat","count":2}]');
});
