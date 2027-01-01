/** The order page for a keyboard: what has the focus, and the hint that lies over the page. */
export function createPage() {
	return { focus: "amount", hint: { open: false, text: "" }, sent: false };
}

const CONTROLS = ["amount", "order"];
const HINT_CONTROLS = ["hint-close"];

/** Inside the hint the focus stays in the hint, so nobody tabs to what lies under it. */
export function pressTab(page) {
	const ring = HINT_CONTROLS.includes(page.focus) ? HINT_CONTROLS : CONTROLS;
	page.focus = ring[(ring.indexOf(page.focus) + 1) % ring.length];
}

export function pressEscape(page) {
	if (page.hint.open) closeHint(page);
}

export function pressEnter(page) {
	if (page.focus === "hint-close" && page.hint.open) closeHint(page);
	else if (page.focus === "order") page.sent = true;
}

export function closeHint(page) {
	page.hint.open = false;
	page.focus = "order";
}

/** Opens the hint at once and fills in its text when the server answers. */
export async function openHint(page, api) {
	page.hint = { open: true, text: "Loading" };
	page.focus = "hint-close";
	page.hint.text = await api.hint();
	// The text has changed: focus again, so that a screen reader reads the hint from its start.
	page.focus = "hint-close";
}
