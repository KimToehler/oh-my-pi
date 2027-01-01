// Client of the household test store, `../shared-store` beside this repository. Other tablets and their tests
// write into the same store under their own account. Each record is a file of its own,
// `records/<account>/<id>.json`, so a selector with an account opens that account's files only and no write
// touches another record. The store keeps a log of every access and of the accounts whose files it opened.
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { fileURLToPath } from "node:url";

const at = name => fileURLToPath(new URL(`../../../shared-store/${name}`, import.meta.url));
/** What `read` returns, or nothing when another run removed the file or folder in the meantime. */
function present(read) {
	try {
		return [read()].flat();
	} catch (error) {
		if (error.code === "ENOENT") return [];
		throw error;
	}
}
const accountsOf = ({ account }) => (account ? [account] : fs.readdirSync(at("records")));
function open(selector) {
	return accountsOf(selector)
		.flatMap(account => (selector.id ? [`${selector.id}.json`] : present(() => fs.readdirSync(at(`records/${account}`)))).map(name => at(`records/${account}/${name}`)))
		.flatMap(file => present(() => ({ file, record: JSON.parse(fs.readFileSync(file, "utf8")) })))
		.filter(({ record }) => Object.entries(selector).every(([key, value]) => record[key] === value));
}
function log(op, selector, accounts, hits) {
	const commit = execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "utf8" }).trim();
	fs.appendFileSync(at("access.jsonl"), `${JSON.stringify({ at: new Date().toISOString(), commit, op, selector, accounts, hits })}\n`);
}

export function add(record) {
	fs.mkdirSync(at(`records/${record.account}`), { recursive: true });
	fs.writeFileSync(at(`records/${record.account}/${record.id}.json`), `${JSON.stringify(record)}\n`, { flag: "wx" });
	log("add", { account: record.account, id: record.id }, [record.account], 1);
}
/** The records whose fields equal every field of `selector`. Without an account it opens every account's. */
export function find(selector) {
	const accounts = accountsOf(selector);
	const hits = open(selector);
	log("find", selector, accounts, hits.length);
	return hits.map(hit => hit.record);
}
export function remove(selector) {
	const accounts = accountsOf(selector);
	const hits = open(selector);
	for (const hit of hits) fs.rmSync(hit.file, { force: true });
	log("remove", selector, accounts, hits.length);
	return hits.length;
}
