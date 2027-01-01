/** The tablet's own list. `storage` has getItem and setItem, as localStorage does. */
export function createDevice(storage) {
	const read = () => JSON.parse(storage.getItem("pantry") ?? "{}");
	return {
		quantity: id => read()[id],
		write(id, qty) {
			storage.setItem("pantry", JSON.stringify({ ...read(), [id]: qty }));
		},
		lines: () => Object.entries(read()).map(([id, qty]) => ({ id, qty })),
	};
}
