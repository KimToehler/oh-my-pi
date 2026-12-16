export function page(title: string, body: string): string {
	const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
	return `<!doctype html><title>${escape(title)}</title><main>${body}</main>`;
}
