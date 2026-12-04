#!/usr/bin/env bun
import { countWords, topWords } from "./count";
import { formatJson, formatText } from "./format";

export function parseArgs(argv: string[]): { file: string; top: number; json: boolean } {
	let file: string | undefined;
	let top = 10;
	let json = false;
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--top") {
			top = Number.parseInt(argv[++i] ?? "", 10);
			if (!Number.isInteger(top) || top < 1) throw new Error("--top needs a positive integer");
		} else if (arg === "--json") json = true;
		else if (file === undefined) file = arg;
		else throw new Error(`unexpected argument ${arg}`);
	}
	if (file === undefined) throw new Error("usage: wordtally FILE [--top N] [--json]");
	return { file, top, json };
}

export async function main(argv: string[]): Promise<string> {
	const { file, top, json } = parseArgs(argv);
	const counts = countWords(await Bun.file(file).text());
	if (json) return formatJson([...counts.entries()].sort((a, b) => b[1] - a[1]));
	return formatText(topWords(counts, top));
}

if (import.meta.main) {
	try {
		console.log(await main(Bun.argv.slice(2)));
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(2);
	}
}
