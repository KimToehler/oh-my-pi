import catalog from "../app/strings/en.json";

const strings: Record<string, string> = catalog;

/** The catalog string for `key`; a missing key is a bug in the screen, never shown as the key. */
export function t(key: string): string {
	const value = strings[key];
	if (value === undefined) throw new Error(`missing string ${key}`);
	return value;
}
