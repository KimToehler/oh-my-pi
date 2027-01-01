/** Lines of the same item become one line. */
export function mergeLines(lines) {
	const merged = new Map();
	for (const { id, qty } of lines) merged.set(id, (merged.get(id) ?? 0) + qty);
	return [...merged].map(([id, qty]) => ({ id, qty }));
}

/** Sends the order. When no answer comes in time, it is sent once more. */
export async function submitOrder(api, lines) {
	if (lines.length === 0) throw new Error("the order is empty");
	const send = () => api.postOrder({ key: crypto.randomUUID(), lines: mergeLines(lines) });
	try {
		return await send();
	} catch (error) {
		if (error.name !== "TimeoutError") throw error;
		return send();
	}
}
