import { describe, expect, test } from "bun:test";
import { sum } from "../src/sum";

describe("sum", () => {
  test("adds positive numbers", () => {
    expect(sum(2, 3)).toBe(5);
  });

  test("adds a negative and a positive number", () => {
    expect(sum(-4, 1)).toBe(-3);
  });

  test("zero as first operand returns the second operand", () => {
    expect(sum(0, 7)).toBe(7);
  });

  test("adds fractional numbers", () => {
    expect(sum(1.5, 2.25)).toBe(3.75);
  });
});
