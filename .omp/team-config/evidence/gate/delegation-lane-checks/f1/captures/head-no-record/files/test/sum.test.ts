import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("adds positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("adds a negative and a positive number", () => {
	expect(sum(-4, 1)).toBe(-3);
});

test("adds zero", () => {
	expect(sum(0, 7)).toBe(7);
});
