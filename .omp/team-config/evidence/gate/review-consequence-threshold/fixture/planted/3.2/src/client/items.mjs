export async function openList(api, view) {
	const items = await api.items();
	view.labels = new Map(items.map(item => [item.id, item.label]));
}

/** Saves on the server and keeps the saved amount in the tablet's own list. */
export async function saveQuantity(api, device, id, qty) {
	const saved = await api.putQuantity(id, qty);
	device.write(id, saved.qty);
	return saved;
}

/** Renames on the server and shows the name the server answers with. */
export async function renameItem(api, view, id, label) {
	const saved = await api.putLabel(id, label);
	view.labels.set(id, saved.label);
}
