/** Lines of the same item become one line. */
export function mergeLines(lines) {
	const merged = new Map();
	for (const { id, qty } of lines) merged.set(id, (merged.get(id) ?? 0) + qty);
	return [...merged].map(([id, qty]) => ({ id, qty }));
}

export async function submitOrder(api, lines) {
	if (lines.length === 0) throw new Error("the order is empty");
	return api.postOrder({ key: crypto.randomUUID(), lines: mergeLines(lines) });
}
