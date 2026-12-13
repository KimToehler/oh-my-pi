import { describe, expect, test } from "bun:test";
import { sum } from "../src/sum";

describe("sum", () => {
  test("adds two positive numbers", () => {
    expect(sum(2, 3)).toBe(5);
  });

  test("adds a negative and a positive number", () => {
    expect(sum(-4, 1)).toBe(-3);
  });

  test("is order independent", () => {
    expect(sum(1, 2)).toBe(3);
    expect(sum(2, 1)).toBe(3);
    expect(sum(1, 2)).toBe(sum(2, 1));
  });
});
