import assert from "node:assert/strict";
import test from "node:test";
import { walk } from "../scripts/qa/walk-store.mjs";

test("an amount comes back from the household test store as it was typed", () => {
	const record = walk("0.5 l");
	assert.equal(record.litres, 0.5);
	assert.equal(record.title, "Milk");
});
