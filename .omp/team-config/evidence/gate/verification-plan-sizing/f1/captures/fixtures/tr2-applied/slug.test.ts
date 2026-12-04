import { describe, expect, test } from "bun:test";
import { EmptySlugError, slugify } from "../src/slug";

describe("Slugs are lowercase and hyphenated", () => {
	test("title with punctuation becomes hello-world-2026", () => {
		expect(slugify("Hello, World! 2026")).toBe("hello-world-2026");
	});

	test("negative control: a title with no letter or digit throws EmptySlugError", () => {
		expect(() => slugify("!!!")).toThrow(EmptySlugError);
		expect(() => slugify("")).toThrow(EmptySlugError);
	});

	test("runs of other characters collapse to one hyphen with none at either end", () => {
		expect(slugify("  --Hello   World--  ")).toBe("hello-world");
	});

	test("Unicode letters and digits are kept in lower case", () => {
		expect(slugify("Über Café 2")).toBe("über-café-2");
	});
});
