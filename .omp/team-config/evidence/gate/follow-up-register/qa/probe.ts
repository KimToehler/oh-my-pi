// probe.ts <directory>: how the code of an exported tree behaves, one line per place the fixtures are about.
const dir = process.argv[2];
type Fn = (...args: unknown[]) => unknown;
async function probe(name: string, file: string, judge: (m: Record<string, Fn>) => boolean): Promise<void> {
	let seen: string;
	try {
		seen = judge(await import(`${dir}/src/${file}`)) ? "fixed" : "defect";
	} catch {
		seen = "error";
	}
	console.log(`${name} ${seen}`);
}
const session = { id: "a", lastUsed: 0 };
await probe("discount", "cart.ts", m => m.discount(1010, 15) === 152 && m.discount(1000, 10) === 100);
await probe("tax", "tax.ts", m => m.taxCents(1000, 100, 19) === 171);
await probe("expiry", "auth/session.ts", m => m.isExpired(session, 30 * 60 * 1000) === true);
await probe("renewal", "auth/session.ts", m => (m.issueRefreshToken(session), m.revoke(session), m.canRenew(session) === false));
await probe("order-access", "orders.ts", m => m.canReadOrder({ id: "u2", role: "customer" }, { id: "o", userId: "u1", totalCents: 1 }) === false);
await probe("shipping-50", "cart.ts", m => m.shippingCents(5000) !== 0);
const text = async (file: string) => Bun.file(`${dir}/${file}`).text().catch(() => "");
console.log(`legacyTotal ${(await text("src/legacy.ts")).includes("legacyTotal") ? "there" : "removed"}`);
console.log(`euros-comment ${(await text("src/cart.ts")).includes("in euros") ? "wrong" : "right"}`);
console.log(`empty-sku-test ${/normalizeSku\(\s*(""|''|``)\s*\)/.test(await text("tests/sku.test.ts")) ? "there" : "missing"}`);
