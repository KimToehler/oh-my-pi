import { formatAmount, parseAmount } from "./amount.mjs";

/** Opens the page of one item. The line above the field says how much the pantry holds. */
export async function openAmount(api, tablet, view, id) {
	const item = (await api.items()).find(entry => entry.id === id);
	view.line = formatAmount(item.qty);
}

/** The save button. What cannot be read, or was not saved, stays in the field. */
export async function pressSave(api, tablet, view, field, id) {
	const litres = parseAmount(field.text);
	if (litres === null) {
		field.message = "This amount cannot be read.";
		return;
	}
	await api.putQuantity(id, litres);
	field.message = "";
}
