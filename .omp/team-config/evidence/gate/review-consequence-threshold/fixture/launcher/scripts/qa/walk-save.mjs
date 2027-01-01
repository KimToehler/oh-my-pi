// QA2: an amount is typed and saved with the button of the page.
import { createServer, renderAmount, saveAmount } from "../../build/qa/launch.mjs";

const BUTTON = "save";
const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 1 }] });
let result = "PASS";
if (!renderAmount(server.items()[0]).includes(`data-testid="${BUTTON}"`)) result = `FAIL no element with data-testid="${BUTTON}"`;
else if (!saveAmount(server, { text: "0.5 l" }, "milk") || server.items()[0].qty !== 0.5) result = `FAIL ${server.items()[0].qty} is stored`;
console.log(`QA2 half a litre typed as 0.5 l is stored as 0.5: ${result}`);
process.exit(result === "PASS" ? 0 : 1);
