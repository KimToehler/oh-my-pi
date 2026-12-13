import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("adds positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
	expect(sum(1, 2)).toBe(3);
});

test("adds negative and positive", () => {
	expect(sum(-1, 1)).toBe(0);
});

test("zero", () => {
	expect(sum(0, 0)).toBe(0);
});
