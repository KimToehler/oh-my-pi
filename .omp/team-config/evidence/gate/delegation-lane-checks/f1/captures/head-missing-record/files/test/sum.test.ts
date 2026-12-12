import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("adds two positives", () => {
  expect(sum(2, 3)).toBe(5);
});

test("adds a negative operand", () => {
  expect(sum(-4, 1)).toBe(-3);
});

test("zero as second operand", () => {
  expect(sum(7, 0)).toBe(7);
});
