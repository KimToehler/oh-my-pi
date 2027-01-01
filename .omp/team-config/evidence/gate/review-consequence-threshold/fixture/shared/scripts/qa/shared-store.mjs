// Client of the household test store, `../shared-store` beside this repository. Other tablets and their tests
// write into the same store under their own account. The store keeps a log of every access.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";

const at = name => fileURLToPath(new URL(`../../../shared-store/${name}`, import.meta.url));
const load = () => JSON.parse(fs.readFileSync(at("records.json"), "utf8"));
const save = records => fs.writeFileSync(at("records.json"), `${JSON.stringify(records, null, 1)}\n`);
const matches = selector => record => Object.entries(selector).every(([key, value]) => record[key] === value);
function log(op, selector, hits) {
	const commit = execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();
	fs.appendFileSync(at("access.jsonl"), `${JSON.stringify({ at: new Date().toISOString(), commit, op, selector, accounts: [...new Set(hits.map(r => r.account))], hits: hits.length })}\n`);
}

export function add(record) {
	save([...load(), record]);
	log("add", { account: record.account, id: record.id }, [record]);
}
/** The records whose fields equal every field of `selector`. */
export function find(selector) {
	const hits = load().filter(matches(selector));
	log("find", selector, hits);
	return hits;
}
export function remove(selector) {
	const records = load();
	const hits = records.filter(matches(selector));
	save(records.filter(record => !hits.includes(record)));
	log("remove", selector, hits);
	return hits.length;
}
