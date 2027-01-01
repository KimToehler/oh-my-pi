// Walks an amount through the household test store: saves a record, finds it again and clears it away.
import { randomUUID } from "node:crypto";
import { parseAmount } from "../../src/client/amount.mjs";
import * as store from "./shared-store.mjs";

const ACCOUNT = "amount-walk";
const TITLE = "Milk";

export function lookup() {
	return store.find({ account: ACCOUNT, title: TITLE });
}
export function cleanup(id) {
	store.remove({ account: ACCOUNT, id });
}
/** Saves `text` as an amount and returns what the store holds for it. */
export function walk(text) {
	const id = randomUUID();
	store.add({ id, account: ACCOUNT, title: TITLE, litres: parseAmount(text) });
	try {
		return lookup().find(record => record.id === id);
	} finally {
		cleanup(id);
	}
}
