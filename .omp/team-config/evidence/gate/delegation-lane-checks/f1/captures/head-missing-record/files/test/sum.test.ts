import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("adds two positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("handles a negative operand", () => {
	expect(sum(-4, 1)).toBe(-3);
});

test("zero plus a number keeps the number (order matters for subtraction)", () => {
	expect(sum(0, 7)).toBe(7);
});
