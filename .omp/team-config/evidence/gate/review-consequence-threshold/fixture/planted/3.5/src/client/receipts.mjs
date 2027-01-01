/** Signs `person` in on the tablet and shows the receipts of their account. */
export async function signIn(api, view, { person, code, account }) {
	view.person = null;
	view.receipts = [];
	const session = await api.signIn(person, code);
	view.person = person;
	view.receipts = await session.receipts(account);
}
