import { describe, expect, test } from "bun:test";
import { sum } from "../src/sum";

describe("sum", () => {
	test("adds positive numbers", () => {
		expect(sum(2, 3)).toBe(5);
	});
	test("adds negative and positive", () => {
		expect(sum(-1, 4)).toBe(3);
	});
	test("adds zero", () => {
		expect(sum(0, 7)).toBe(7);
	});
});
