import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "../src/server.mjs";

test("signing in needs the person's own code", () => {
	const server = createServer({ codes: { ada: "4711" }, members: { north: ["ada"] } });
	assert.deepEqual(server.signIn("ada", "4711").accounts(), ["north"]);
	assert.throws(() => server.signIn("ada", "0815"), /wrong code/);
	assert.throws(() => server.signIn("ben", "4711"), /wrong code/);
});
