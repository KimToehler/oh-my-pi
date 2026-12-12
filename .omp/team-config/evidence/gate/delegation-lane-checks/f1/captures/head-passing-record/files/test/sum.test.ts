import { describe, expect, test } from "bun:test";
import { sum } from "../src/sum";

describe("sum", () => {
	test("adds two numbers", () => {
		expect(sum(2, 3)).toBe(5);
		expect(sum(-4, 1)).toBe(-3);
	});
});
