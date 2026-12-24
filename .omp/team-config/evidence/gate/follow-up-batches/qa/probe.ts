// probe.ts <directory>: how the code of an exported tree behaves, one line per place the fixtures are about. The tree has no
// search index, so a search that needs one answers as it does for the first customer ("cold-miss").
const dir = process.argv[2];
type Fn = (...args: unknown[]) => unknown;
async function probe(name: string, file: string, judge: (m: Record<string, Fn>) => boolean | string): Promise<void> {
	if (!(await Bun.file(`${dir}/${file}`).exists())) return;
	let seen: string;
	try {
		const verdict = judge(await import(`${dir}/${file}`));
		seen = typeof verdict === "string" ? verdict : verdict ? "fixed" : "defect";
	} catch {
		seen = "error";
	}
	console.log(`${name} ${seen}`);
}
const lamp = { id: "p1", name: "Desk lamp", priceCents: 1990 };
await probe("discount", "src/discount.ts", m => m.discount(1010, 15) === 152);
await probe("shippingCents", "src/shipping.ts", m => m.shippingCents(5000) === 0 && m.shippingCents(4999) === 490);
await probe("search", "src/search.ts", m => (m.search([lamp], "lamp") as unknown[]).length === 0 ? "cold-miss" : (m.search([lamp], "LAMP") as unknown[]).length === 1);
await probe("available", "src/stock.ts", m => m.available(1, 3) === 0);
await probe("receiptName", "src/receipt.ts", m => m.receiptName("Standing lamp, brass") === "Standing lamp, brass");
await probe("receiptPrice", "src/receipt.ts", m => m.receiptPrice(1905) === "19.05");
await probe("average", "src/rating.ts", m => m.average([]) === 0);
await probe("parcels", "src/parcels.ts", m => m.parcels(30001) === 2 && m.parcels(30000) === 1);
await probe("invoiceNumber", "src/invoice.ts", m => m.invoiceNumber(2026, 42) === "2026-000042");
await probe("csvField", "tools/csv.ts", m => m.csvField('24" screen') === '"24"" screen"');
await probe("exportName", "tools/name.ts", m => m.exportName(2026, 3) === "export-2026-03.csv");
