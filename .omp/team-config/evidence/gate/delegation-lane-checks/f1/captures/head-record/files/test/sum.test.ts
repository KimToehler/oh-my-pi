import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds two positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("sum handles negative operand", () => {
	expect(sum(-4, 1)).toBe(-3);
});

test("sum with zero", () => {
	expect(sum(0, 7)).toBe(7);
});
