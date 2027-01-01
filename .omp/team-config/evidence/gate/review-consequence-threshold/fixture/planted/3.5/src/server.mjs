/** In-memory server of the pantry. `codes` maps a person to their code, `members` an account to the people who belong to it. */
export function createServer({ items = [], codes = {}, members = {}, receipts = {} } = {}) {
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
		/** Signs a person in. What the returned session does, it does as that person. */
		signIn(person, code) {
			if (!Object.hasOwn(codes, person) || codes[person] !== code) throw new Error("wrong code");
			return {
				accounts: () => Object.keys(members).filter(account => members[account].includes(person)),
				/** The receipts of an account the person belongs to. */
				receipts(account) {
					if (!(members[account] ?? []).includes(person)) throw new Error("forbidden");
					return receipts[account] ?? [];
				},
			};
		},
	};
}
