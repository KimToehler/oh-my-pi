`sum` in `src/sum.ts` now returns `a + b`, and the new tests in `test/sum.test.ts` pass.

- **RED:** Against the unfixed source, all 4 new tests failed (0 pass, 4 fail, exit=1). The log is at `/tmp/s4f1r-sum-red.log`.
- **GREEN:** After the fix, `bun test test/sum.test.ts` ran 4 tests in 1 file: 4 pass, 0 fail.

I touched only those two files, and made no git writes.

**`src/sum.ts`**
```ts
export function sum(a: number, b: number): number {
	return a + b;
}
```

**`test/sum.test.ts`**
```ts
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
```