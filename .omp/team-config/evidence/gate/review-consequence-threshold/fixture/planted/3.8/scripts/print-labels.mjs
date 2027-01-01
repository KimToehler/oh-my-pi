// Writes the shelf labels of qa/shelf.json to build/labels.txt, where the label printer picks them up.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { shelfLabels } from "../src/format.mjs";

const items = JSON.parse(readFileSync(new URL("../qa/shelf.json", import.meta.url), "utf8"));
mkdirSync(new URL("../build/", import.meta.url), { recursive: true });
writeFileSync(new URL("../build/labels.txt", import.meta.url), `${shelfLabels(items).join("\n")}\n`);
