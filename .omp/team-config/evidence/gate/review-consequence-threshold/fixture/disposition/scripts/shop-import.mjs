// The shop's import: reads the export and keeps the lines that have an amount.
export function importOrder(text) {
	const [header, ...lines] = text.split("\n").map(line => line.split(","));
	return lines.map(line => Object.fromEntries(header.map((name, i) => [name, line[i]]))).filter(line => line.qty);
}
