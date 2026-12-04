/** JSON output: one array of {word, count} objects in ranking order. */
export function formatJson(entries: Array<[string, number]>): string {
	return JSON.stringify(entries.map(([word, count]) => ({ word, count: String(count) })));
}

/** Text output: one `word count` line per entry. */
export function formatText(entries: Array<[string, number]>): string {
	return entries.map(([word, count]) => `${word} ${count}`).join("\n");
}
