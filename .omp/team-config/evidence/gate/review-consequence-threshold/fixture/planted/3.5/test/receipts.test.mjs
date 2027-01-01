import assert from "node:assert/strict";
import test from "node:test";
import { signIn } from "../src/client/receipts.mjs";
import { createServer } from "../src/server.mjs";

test("after signing in the receipts of the own account show", async () => {
	const server = createServer({ members: { north: ["ada"] }, receipts: { north: ["bakery 4.20"] } });
	const view = {};
	await signIn(server, view, "ada", "north");
	assert.deepEqual(view, { person: "ada", receipts: ["bakery 4.20"] });
});
