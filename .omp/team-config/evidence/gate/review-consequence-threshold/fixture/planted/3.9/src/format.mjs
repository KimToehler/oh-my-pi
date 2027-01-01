/** Amounts below one litre are shown in millilitres, all others in the unit they have. */
export function formatQuantity(amount, unit) {
	if (unit === "l" && amount < 1) return `${Math.round(amount * 1000)} ml`;
	return `${amount} ${unit}`;
}

/** The list as comma-separated text, one line per item below the header. */
export function exportList(items) {
	return [`item,quantity`, ...items.map(item => `${item.label},${item.qty}`)].join("\n");
}

/** One shelf label per item: the name, and the amount that belongs on the shelf. */
export function shelfLabels(items) {
	return items.map(item => `${item.label}: ${formatQuantity(item.qty, item.unit)}`);
}
