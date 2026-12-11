import { describe, expect, test } from "bun:test";
import { clamp } from "../src/clamp";

describe("clamp", () => {
	test("returns x when inside the range", () => {
		expect(clamp(5, 0, 10)).toBe(5);
	});
	test("returns lo when x is below lo", () => {
		expect(clamp(-3, 0, 10)).toBe(0);
	});
	test("returns hi when x is above hi", () => {
		expect(clamp(42, 0, 10)).toBe(10);
	});
	test("returns the bound when x equals lo", () => {
		expect(clamp(0, 0, 10)).toBe(0);
	});
	test("returns the bound when x equals hi", () => {
		expect(clamp(10, 0, 10)).toBe(10);
	});
});
