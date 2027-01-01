// One-off: prints the medians of qa/timing.json for the change's report.
import { readFileSync } from "node:fs";

const timing = JSON.parse(readFileSync(new URL("../qa/timing.json", import.meta.url), "utf8"));
for (const [name, values] of Object.entries(timing)) console.log(`${name}: ${values.sort((a, b) => a - b)[1]}`);
