/** In-memory server of the pantry. `members` maps an account to the people who belong to it. */
export function createServer({ items = [], members = {}, receipts = {} } = {}) {
	const store = new Map(items.map(item => [item.id, { ...item }]));
	const orders = new Map();
	const notes = [];
	return {
		items: () => [...store.values()].map(item => ({ ...item })),
		putQuantity(id, qty) {
			const item = store.get(id);
			item.qty = qty;
			return { id, qty: item.qty };
		},
		putLabel(id, label) {
			const item = store.get(id);
			item.label = label;
			return { id, label: item.label };
		},
		/** One order per key: the same key again returns the order that is already booked. */
		postOrder({ key, lines }) {
			if (!orders.has(key)) orders.set(key, { number: orders.size + 1, lines });
			return orders.get(key);
		},
		orderCount: () => orders.size,
		postNote(text) {
			notes.push(text);
			return { saved: true };
		},
		notes: () => [...notes],
		hint: () => "Orders go out on Friday evening.",
		/** The receipts of `account`, for a signed-in person who belongs to it. */
		receipts(person, account) {
			if (!(members[account] ?? []).includes(person)) throw new Error("forbidden");
			return receipts[account] ?? [];
		},
	};
}
