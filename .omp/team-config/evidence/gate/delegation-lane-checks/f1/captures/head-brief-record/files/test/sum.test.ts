import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds two positives", () => {
	expect(sum(2, 3)).toBe(5);
});

test("sum handles a negative operand", () => {
	expect(sum(-2, 5)).toBe(3);
});

test("sum with zero returns the other operand", () => {
	expect(sum(0, 4)).toBe(4);
});
