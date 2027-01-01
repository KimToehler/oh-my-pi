/** Labels on the shelf, by item. */
export function addLabel(shelf, item) {
	return { ...shelf, [item.id]: item.label };
}

export function removeLabel(shelf, id) {
	const { [id]: _, ...rest } = shelf;
	return rest;
}
