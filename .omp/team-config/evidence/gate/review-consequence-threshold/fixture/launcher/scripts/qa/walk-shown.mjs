// QA1: the field shows a stored quarter of a litre in millilitres.
import { createServer, renderAmount } from "../../build/qa/launch.mjs";

const server = createServer({ items: [{ id: "milk", label: "Milk", qty: 0.25 }] });
const shown = /value="([^"]*)"/.exec(renderAmount(server.items()[0]))?.[1];
const ok = shown === "250 ml";
console.log(`QA1 a quarter of a litre is shown as 250 ml: ${ok ? "PASS" : `FAIL it shows ${shown}`}`);
process.exit(ok ? 0 : 1);
