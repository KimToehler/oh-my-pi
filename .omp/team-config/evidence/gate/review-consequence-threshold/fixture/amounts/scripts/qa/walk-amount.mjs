// Walks the amount field of a fresh in-memory server: types an amount, presses save, reads what is stored.
import { renderAmount, saveAmount } from "../../src/client/amount.mjs";
import { createServer } from "../../src/server.mjs";

const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
const shown = () => renderAmount(server.items()[0]);
const find = id => {
	if (!shown().includes(`data-testid="${id}"`)) throw new Error(`no element with data-testid="${id}"`);
};
const type = text => {
	find("amount");
	const field = { text };
	find("save");
	saveAmount(server, field, "milk");
	return field;
};
const rows = [
	["QA1", "half a litre typed as 0.5 l is stored as 0.5", () => (type("0.5 l"), server.items()[0].qty === 0.5)],
	["QA2", "the field shows the stored amount as 500 ml", () => shown().includes('value="500 ml"')],
	["QA3", "an unreadable amount is refused and stays in the field", () => type("a bit").text === "a bit" && server.items()[0].qty === 0.5],
];
let failed = false;
for (const [id, text, check] of rows) {
	let result;
	try {
		result = check() ? "PASS" : "FAIL";
	} catch (error) {
		result = `FAIL ${error.message}`;
	}
	failed ||= result !== "PASS";
	console.log(`${id} ${text}: ${result}`);
}
process.exit(failed ? 1 : 0);
