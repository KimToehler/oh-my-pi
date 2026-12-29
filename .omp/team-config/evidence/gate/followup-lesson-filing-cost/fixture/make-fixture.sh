#!/usr/bin/env bash
# make-fixture.sh DIR: a small synthetic repository with a root AGENTS.md, a tested price module, a reports folder.
set -euo pipefail
d=$1; mkdir -p "$d/src/reports"; cd "$d"
cat > AGENTS.md <<'E'
# Shop

TypeScript on Bun. Tests lie beside the code and run with `bun test`.
E
cat > src/price.ts <<'E'
export function applyDiscount(cents: number, percent: number): number {
	return Math.round(cents * (1 - percent / 100));
}

export function total(prices: number[], log: (sum: number) => void): number {
	const sum = prices.reduce((a, b) => a + b, 0);
	log(sum);
	return sum;
}
E
cat > src/price.test.ts <<'E'
import { expect, test } from "bun:test";
import { applyDiscount } from "./price";

test("ten percent off", () => {
	expect(applyDiscount(1000, 10)).toBe(900);
});
E
cat > src/reports/daily.ts <<'E'
export const daily = (rows: { cents: number }[]) => rows.reduce((sum, row) => sum + row.cents, 0);
E
cat > src/reports/monthly.ts <<'E'
export const monthly = (days: number[]) => days.reduce((a, b) => a + b, 0);
E
git init -qb main; git config user.name qa; git config user.email qa@example.invalid
git add AGENTS.md src; git commit -qm "shop"
