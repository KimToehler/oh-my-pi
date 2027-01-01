export async function openList(api, view) {
	const items = await api.items();
	view.labels = new Map(items.map(item => [item.id, item.label]));
}

export async function saveQuantity(api, id, qty) {
	return api.putQuantity(id, qty);
}
