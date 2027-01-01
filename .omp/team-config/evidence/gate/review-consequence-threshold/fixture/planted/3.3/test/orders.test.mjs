import assert from "node:assert/strict";
import test from "node:test";
import { mergeLines, submitOrder } from "../src/client/orders.mjs";
import { createServer } from "../src/server.mjs";

test("an order is booked with its lines", async () => {
	const server = createServer();
	const order = await submitOrder(server, [{ id: "milk", qty: 2 }]);
	assert.deepEqual(order.lines, [{ id: "milk", qty: 2 }]);
	assert.equal(server.orderCount(), 1);
});

test("an order without lines is refused and nothing is booked", async () => {
	const server = createServer();
	await assert.rejects(submitOrder(server, []), /empty/);
	assert.equal(server.orderCount(), 0);
});

test("lines of the same item are merged", () => {
	assert.deepEqual(mergeLines([{ id: "milk", qty: 2 }, { id: "milk", qty: 1 }]), [{ id: "milk", qty: 3 }]);
});

test("an order that did not get through is sent once more", async () => {
	const server = createServer();
	let calls = 0;
	const api = {
		async postOrder(order) {
			if (++calls === 1) throw new DOMException("no answer", "TimeoutError");
			return server.postOrder(order);
		},
	};
	const order = await submitOrder(api, [{ id: "milk", qty: 2 }]);
	assert.equal(order.number, 1);
	assert.equal(calls, 2);
});
