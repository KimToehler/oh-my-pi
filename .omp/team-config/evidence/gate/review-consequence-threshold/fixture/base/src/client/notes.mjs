/** `form` is the note field: the text in it and the message below it. */
export async function submitNote(api, form) {
	await api.postNote(form.text);
	form.text = "";
}
