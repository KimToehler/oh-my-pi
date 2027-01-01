import assert from "node:assert/strict";
import test from "node:test";
import { addLabel } from "../src/shelf.mjs";

test("an added label is on the shelf", () => {
	assert.deepEqual(addLabel({}, { id: "milk", label: "Milk" }), { milk: "Milk" });
});
