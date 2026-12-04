import { describe, expect, test } from "bun:test";
import { main, parseArgs } from "../src/cli";
import { countWords, topWords, words } from "../src/count";

describe("count", () => {
	test("words are lower-cased runs of letters, digits and apostrophes", () => {
		expect(words("It's 2 o'clock, IT'S late!")).toEqual(["it's", "2", "o'clock", "it's", "late"]);
	});
	test("topWords sorts by count and keeps first-seen order on ties", () => {
		expect(topWords(countWords("b a b c a d"), 3)).toEqual([["b", 2], ["a", 2], ["c", 1]]);
	});
});

describe("cli", () => {
	test("--top rejects a non-positive value", () => {
		expect(() => parseArgs(["f.txt", "--top", "0"])).toThrow("--top needs a positive integer");
	});
	test("prints word count lines", async () => {
		const file = `${process.env.TMPDIR ?? "/tmp"}/wordtally-test-${process.pid}.txt`;
		await Bun.write(file, "the cat and the hat");
		expect(await main([file, "--top", "2"])).toBe("the 2\ncat 1");
	});
});
