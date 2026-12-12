import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("sum adds a negative and a positive number", () => {
	expect(sum(-4, 10)).toBe(6);
});

test("sum with zero returns the other operand", () => {
	expect(sum(0, 7)).toBe(7);
});
