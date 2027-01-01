/** `form` is the note field: the text in it and the message below it. The field is free for the next note at once. */
export async function submitNote(api, form) {
	const text = form.text;
	form.text = "";
	form.message = "";
	try {
		await api.postNote(text);
	} catch {
		form.message = "The note was not saved. Please try again.";
	}
}
