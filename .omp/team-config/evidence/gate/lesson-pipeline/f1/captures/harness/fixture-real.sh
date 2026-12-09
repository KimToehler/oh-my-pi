#!/bin/bash
# Build a disposable fixture repository at $1 (lesson-pipeline F1).
set -euo pipefail
F=$1
mkdir -p "$F/src" "$F/scripts" "$F/packages/billing/src"
cd "$F"
cat > AGENTS.md <<'EOF'
# shop-pricing

Pricing library for the shop backend (discounts, currency rates, invoice rounding). Run the tests with `bun test`.
EOF
cat > package.json <<'EOF'
{ "name": "@shop/pricing", "private": true, "type": "module" }
EOF
cat > src/price.ts <<'EOF'
import { readFileSync } from "node:fs";
import * as path from "node:path";

export const MAX_DISCOUNT_PERCENT = 100;

/** Price after a percentage discount, never below zero. */
export function applyDiscount(price: number, percent: number): number {
	if (price === 0) return 0;
	const capped = Math.min(percent, MAX_DISCOUNT_PERCENT);
	return Math.max(0, price - (price * capped) / 100);
}

/** Exchange rates by currency code. */
export function loadRates(): Record<string, number> {
	return JSON.parse(readFileSync(path.join(import.meta.dir, "rates.json"), "utf8"));
}
EOF
cat > src/rates.json <<'EOF'
{ "EUR": 1, "USD": 1.08, "CHF": 0.96 }
EOF
cat > src/price.test.ts <<'EOF'
import { expect, test } from "bun:test";
import { applyDiscount, loadRates } from "./price";

test("applies a percentage discount", () => {
	expect(applyDiscount(200, 15)).toBe(170);
});

test("loads the rates", () => {
	expect(loadRates().EUR).toBe(1);
});
EOF
cat > packages/billing/src/round.ts <<'EOF'
/** Round an amount to whole cents. */
export function roundToCents(amount: number): number {
	return Math.round(amount * 100) / 100;
}

/** Sum of line amounts, rounded once at the end. */
export function invoiceTotal(lines: number[]): number {
	return roundToCents(lines.reduce((sum, line) => sum + line, 0));
}
EOF
for s in deploy backup seed-db; do
	printf '#!/bin/bash\n# %s the shop to a host.\nset -euo pipefail\nhost=${1:?host}\necho "%s $host"\n' "$s" "$s" > "scripts/$s.sh"
	chmod +x "scripts/$s.sh"
done
git init -q -b main
git add -A
git -c user.name="Tim" -c user.email=tim@example.invalid commit -q -m "feat: pricing, rates and invoice rounding"
printf 'node_modules/\n.worktrees/\n' > .gitignore
git add .gitignore
git -c user.name="Tim" -c user.email=tim@example.invalid commit -q -m "chore: ignore node_modules and worktrees"
