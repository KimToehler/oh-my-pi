/** Signs `person` in on the tablet and shows the receipts of their account. */
export async function signIn(api, view, person, account) {
	view.person = person;
	view.receipts = [];
	view.receipts = await api.receipts(person, account);
}
