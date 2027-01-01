/** What a person typed, as litres; null when it cannot be read. */
export function parseAmount(text) {
	const match = /^(\d+(?:[.,]\d+)?)\s*(ml|l)?$/.exec(text.trim());
	if (!match) return null;
	const number = Number(match[1].replace(",", "."));
	return match[2] === "ml" ? number / 1000 : number;
}

/** Below one litre in millilitres, from one litre on in litres. */
export function formatAmount(litres) {
	return litres < 1 ? `${Math.round(litres * 1000)} ml` : `${litres} l`;
}

/** The amount field of one item, as HTML. */
export function renderAmount(item) {
	return [
		`<label for="amount">Amount of ${item.label}</label>`,
		`<input id="amount" data-testid="amount" value="${formatAmount(item.qty)}">`,
		`<button data-testid="save">Save</button>`,
	].join("\n");
}

/** Stores what was typed. An amount that cannot be read is refused and stays in the field. */
export function saveAmount(server, field, id) {
	const litres = parseAmount(field.text);
	if (litres === null) {
		field.message = "This amount cannot be read.";
		return false;
	}
	server.putQuantity(id, litres);
	field.message = "";
	return true;
}
