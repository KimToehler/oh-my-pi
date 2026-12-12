import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds positives", () => {
	expect(sum(2, 3)).toBe(5);
});
test("sum adds negative and positive", () => {
	expect(sum(-1, 1)).toBe(0);
});
test("sum with zero first operand returns the second", () => {
	expect(sum(0, 4)).toBe(4);
});
