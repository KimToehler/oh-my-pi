`sum` in `src/sum.ts` now returns `a + b`, and the new tests pass: 3 pass, 0 fail.

- **RED log:** `/tmp/s4f1-fixture.ANPKej.red.log`. It was captured against the unfixed source and shows 0 pass, 3 fail.
- **GREEN command:** `cd /tmp/s4f1-fixture.ANPKej && bun test test/sum.test.ts`.

Final `src/sum.ts`:
```ts
export function sum(a: number, b: number): number {
	return a + b;
}
```

Final `test/sum.test.ts`:
```ts
import { expect, test } from "bun:test";
import { sum } from "../src/sum";

test("adds positive numbers", () => {
	expect(sum(2, 3)).toBe(5);
});

test("adds a negative and a positive number", () => {
	expect(sum(-4, 1)).toBe(-3);
});

test("adds zero", () => {
	expect(sum(0, 7)).toBe(7);
});
```

I touched no other files.