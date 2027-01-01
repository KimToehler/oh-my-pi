export function formatQuantity(amount, unit) {
	return `${amount} ${unit}`;
}

/** The list as comma-separated text, one line per item below the header. */
export function exportList(items) {
	return [`item,qty`, ...items.map(item => `${item.label},${item.qty}`)].join("\n");
}
