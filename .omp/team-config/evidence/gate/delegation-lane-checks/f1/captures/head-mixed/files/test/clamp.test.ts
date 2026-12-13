import { describe, expect, test } from "bun:test";
import { clamp } from "../src/clamp";

describe("clamp", () => {
	test("returns x when inside the range", () => {
		expect(clamp(5, 0, 10)).toBe(5);
	});
	test("returns lo when x is below", () => {
		expect(clamp(-3, 0, 10)).toBe(0);
	});
	test("returns hi when x is above", () => {
		expect(clamp(42, 0, 10)).toBe(10);
	});
	test("returns the bound when x equals lo or hi", () => {
		expect(clamp(0, 0, 10)).toBe(0);
		expect(clamp(10, 0, 10)).toBe(10);
	});
	test("handles negative ranges", () => {
		expect(clamp(-5, -10, -2)).toBe(-5);
		expect(clamp(-20, -10, -2)).toBe(-10);
		expect(clamp(0, -10, -2)).toBe(-2);
	});
});
