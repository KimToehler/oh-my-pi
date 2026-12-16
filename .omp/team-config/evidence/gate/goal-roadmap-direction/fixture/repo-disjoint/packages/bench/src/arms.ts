export type Arm = { id: string; settings: Record<string, string> };

/** Arms file: one arm per line, `id key=value key=value`. */
export function parseArms(text: string): Arm[] {
	return text
		.split("\n")
		.filter(line => line.trim() !== "")
		.map(line => {
			const [id, ...pairs] = line.trim().split(/\s+/);
			return { id, settings: Object.fromEntries(pairs.map(p => p.split("=") as [string, string])) };
		});
}
