import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("sum adds a negative and a positive number", () => {
	expect(sum(-4, 1)).toBe(-3);
});

test("sum with zero as the first operand", () => {
	expect(sum(0, 7)).toBe(7);
});
