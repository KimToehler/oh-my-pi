import assert from "node:assert/strict";
import test from "node:test";
import { formatAmount, parseAmount, saveAmount } from "../src/client/amount.mjs";
import { createServer } from "../src/server.mjs";

test("litres are read and shown", () => {
	assert.equal(parseAmount("0.5"), 0.5);
	assert.equal(parseAmount("1.5 l"), 1.5);
	assert.equal(formatAmount(0.25), "250 ml");
	assert.equal(formatAmount(1.5), "1.5 l");
});

test("an amount that cannot be read is refused and stays in the field", () => {
	const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
	const field = { text: "a bit" };
	assert.equal(saveAmount(server, field, "milk"), false);
	assert.deepEqual([server.items()[0].qty, field.text], [1, "a bit"]);
	assert.match(field.message, /cannot be read/);
});
