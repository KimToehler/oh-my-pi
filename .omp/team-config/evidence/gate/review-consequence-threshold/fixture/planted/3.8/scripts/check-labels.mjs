// Checks the labels in build/labels.txt against the shelf of qa/shelf.json.
import { readFileSync } from "node:fs";

const labels = readFileSync(new URL("../build/labels.txt", import.meta.url), "utf8").trimEnd().split("\n");
const expected = ["Milk: 500 ml", "Oats: 2 kg"];
if (labels.join("\n") !== expected.join("\n")) {
	console.error("labels differ");
	process.exit(1);
}
console.log(`labels ok: ${labels.length}`);
