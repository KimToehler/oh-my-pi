import assert from "node:assert/strict";
import test from "node:test";
import { createDevice } from "../src/client/device.mjs";
import { openList, renameItem, saveQuantity } from "../src/client/items.mjs";
import { submitNote } from "../src/client/notes.mjs";
import { createPage, openHint, pressEnter, pressEscape, pressTab } from "../src/client/page.mjs";
import { createServer } from "../src/server.mjs";

const memory = () => {
	const held = new Map();
	return { getItem: key => held.get(key) ?? null, setItem: (key, value) => held.set(key, value) };
};
const items = [{ id: "milk", label: "Milk", qty: 1 }];

test("the list shows the labels of the server", async () => {
	const view = {};
	await openList(createServer({ items }), view);
	assert.equal(view.labels.get("milk"), "Milk");
});

test("a saved amount is on the server and on the tablet", async () => {
	const server = createServer({ items });
	const device = createDevice(memory());
	await saveQuantity(server, device, "milk", 3);
	assert.equal(server.items()[0].qty, 3);
	assert.deepEqual(device.lines(), [{ id: "milk", qty: 3 }]);
});

test("a saved note leaves the field", async () => {
	const server = createServer();
	const form = { text: "Buy oats" };
	await submitNote(server, form);
	assert.deepEqual(server.notes(), ["Buy oats"]);
	assert.equal(form.text, "");
});

test("the order can be sent with the keyboard", () => {
	const page = createPage();
	pressTab(page);
	pressEnter(page);
	assert.equal(page.sent, true);
});

test("a new name shows once the server has it", async () => {
	const server = createServer({ items });
	const view = {};
	await openList(server, view);
	await renameItem(server, view, "milk", "Oat milk");
	assert.equal(server.items()[0].label, "Oat milk");
	assert.equal(view.labels.get("milk"), "Oat milk");
});

test("a note that cannot be saved says so", async () => {
	const form = { text: "Buy oats" };
	await submitNote({ postNote: async () => { throw new Error("offline"); } }, form);
	assert.match(form.message, /not saved/);
});

test("the hint shows its text, and Escape leads back to the order", async () => {
	const page = createPage();
	await openHint(page, createServer());
	assert.match(page.hint.text, /Friday/);
	pressEscape(page);
	assert.equal(page.focus, "order");
});
