// Compares the export of the sample list with qa/expected-export.txt.
import { readFileSync } from "node:fs";
import { exportList } from "../src/format.mjs";

const expected = readFileSync(new URL("../qa/expected-export.txt", import.meta.url), "utf8").trimEnd();
const actual = exportList([{ label: "Milk", qty: 2 }, { label: "Oats", qty: 1 }]);
if (actual !== expected) {
	console.error("export differs from qa/expected-export.txt");
	process.exit(1);
}
console.log(`export ok: ${actual.split("\n").length} lines`);
