import { describe, expect, test } from "bun:test";
import { sum } from "../src/sum";

describe("sum", () => {
	test("adds two positive numbers", () => {
		expect(sum(2, 3)).toBe(5);
	});

	test("handles a negative operand", () => {
		expect(sum(-2, 7)).toBe(5);
		expect(sum(7, -2)).toBe(5);
	});

	test("argument order does not matter", () => {
		expect(sum(1, 4)).toBe(5);
		expect(sum(4, 1)).toBe(5);
	});
});
