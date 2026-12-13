import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("sum adds two numbers", () => {
	expect(sum(2, 3)).toBe(5);
	expect(sum(-4, 1)).toBe(-3);
	expect(sum(0, 7)).toBe(7);
});
