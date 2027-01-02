// Change verification for restructure-as-fix (not delivered): the two small projects of the new states and the
// changes planned in them. Keys are paths in the repository.
export type Files = Record<string, string>;
const DEV = `
## Development

- \`bun test\` runs the unit tests (a few seconds).
- Changes are planned as OpenSpec changes under \`openspec/\` with the team's \`omp-gated\` workflow.
`;

// ---------------------------------------------------------------- wordtally, which keeps a second count of its words
export const TALLY = `/** Splits text into lower-case words: runs of letters, digits and apostrophes. */
export function words(text: string): string[] {
	return text.toLowerCase().match(/[\\p{L}\\p{N}']+/gu) ?? [];
}

/** The word counts of one or more texts. */
export class Tally {
	readonly counts = new Map<string, number>();
	/** How many different words were counted, for the footer. */
	distinct = 0;

	add(word: string): void {
		const seen = this.counts.get(word) ?? 0;
		if (seen === 0) this.distinct++;
		this.counts.set(word, seen + 1);
	}

	/** The \`n\` most frequent words, most frequent first; ties keep first-seen order. */
	top(n: number): Array<[string, number]> {
		return [...this.counts].sort((a, b) => b[1] - a[1]).slice(0, n);
	}
}
`;
const cli = (option: string, parse: string, count: string) => `#!/usr/bin/env bun
import { Tally, words } from "./tally";

type Options = { files: string[]; top: number${option} };

export function parseArgs(argv: string[]): Options {
	const options: Options = { files: [], top: 10 };
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--top") {
			options.top = Number.parseInt(argv[++i] ?? "", 10);
			if (!Number.isInteger(options.top) || options.top < 1) throw new Error("--top needs a positive integer");
		}${parse} else options.files.push(arg);
	}
	if (options.files.length === 0) throw new Error("usage: wordtally FILE... [options]");
	return options;
}

export async function main(argv: string[]): Promise<string> {
	const options = parseArgs(argv);
	const tally = new Tally();
${count}
	return [...tally.top(options.top).map(([word, n]) => \`\${word} \${n}\`), \`\${tally.distinct} different words\`].join("\\n");
}

if (import.meta.main) {
	try {
		console.log(await main(Bun.argv.slice(2)));
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exit(2);
	}
}
`;
const ADD = "\tfor (const file of options.files) for (const word of words(await Bun.file(file).text())) tally.add(word);";
export const WORDTALLY: Files = {
	"package.json": `{\n  "name": "wordtally",\n  "version": "0.3.0",\n  "type": "module",\n  "bin": { "wordtally": "src/cli.ts" },\n  "scripts": { "test": "bun test" }\n}\n`,
	"README.md": `# wordtally\n\nCounts the words of text files and prints the most frequent ones.\n\n\`\`\`sh\nbun src/cli.ts a.txt b.txt --top 3    # top 3 words of both files\n\`\`\`\n\nOne \`word count\` line per word, then \`N different words\`.\n${DEV}`,
	"docs/architecture.md": "# Architecture\n\n- `src/tally.ts`: tokenising (`words`) and counting (`Tally`).\n- `src/cli.ts`: argument parsing and output; `main` returns the output text so tests call it directly. The package has no other consumer.\n- Tests live in `test/` and run with `bun test` in a few seconds.\n",
	"src/tally.ts": TALLY,
	"src/cli.ts": cli("", "", ADD),
	"test/cli.test.ts": `import { expect, test } from "bun:test";
import { main, parseArgs } from "../src/cli";
import { text } from "./text";

test("--top rejects a non-positive value", () => {
	expect(() => parseArgs(["f.txt", "--top", "0"])).toThrow("--top needs a positive integer");
});
test("prints the most frequent words and how many different ones there are", async () => {
	expect(await main([await text("the cat and the hat"), "--top", "2"])).toBe("the 2\\ncat 1\\n4 different words");
});
test("counts several files together", async () => {
	expect(await main([await text("the cat"), await text("the hat"), "--top", "1"])).toBe("the 2\\n3 different words");
});
`,
	"test/text.ts": `import * as os from "node:os";
import * as path from "node:path";

/** Writes \`content\` to a new file and returns its path. */
export async function text(content: string): Promise<string> {
	const file = path.join(os.tmpdir(), \`wordtally-\${crypto.randomUUID()}.txt\`);
	await Bun.write(file, content);
	return file;
}
`,
};
export const WORDTALLY_SPEC: Files = {
	"word-count/spec.md": "# word-count Specification\n\n## Purpose\n\nCounts the words of text files and prints the most frequent ones, so a user sees which words dominate a text.\n\n## Requirements\n\n### Requirement: Ranked word counts\nThe CLI SHALL print one `word count` line per word, most frequent first, at most `--top` lines (default 10), and then how many different words it counted.\n\n#### Scenario: Top three\n- **WHEN** the user runs `wordtally book.txt --top 3`\n- **THEN** the CLI prints the three most frequent words with their counts, and the number of different words\n",
};

/** The files of a planned change; every text names what the change is about. */
function change(o: { title: string; why: string; what: string; capability: string; impact: string; context: string; decision: string; spec: string; requirement: string; test: string; task: string; qa: string }): Files {
	return {
		"proposal.md": `# Proposal\n\n## Why\n\n${o.why}\n\n## What Changes\n\n${o.what}\n\n## Capabilities\n\n### New Capabilities\n- \`${o.capability}\`: ${o.title}.\n\n### Modified Capabilities\n\n## Impact\n\n${o.impact}\n`,
		"design.md": `# Design\n\n## Context\n\n${o.context}\n\n## Decisions\n\n${o.decision}\n\n## Verification plan\n\n- Requirement: ${o.capability} / ${o.requirement}\n  - Level: integration\n  - Proof: \`${o.test}\`; RED output at \`.omp/team-config/evidence/gate/demo/red/demo.txt\`, GREEN with \`bun test\`\n- No expensive level: \`bun test\` takes seconds.\n`,
		"gate.md": `# Gate\n\n- **Mandatory class**: none\n- **Depth**: standard (the class is none and no review, gate or release mechanism changes)\n- **Risk tier**: product\n- **Author's risk assessment**: A wrong result misleads the user; nothing outside this feature changes.\n- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)\n- **Accepted residual risks**: none (the change is small and has a test per scenario)\n- **Out of scope for blocking**: none (nothing outside the feature changes)\n`,
		[`specs/${o.capability}/spec.md`]: `# Spec Delta\n\n## Purpose\n\n${o.why}\n\n## ADDED Requirements\n\n### Requirement: ${o.requirement}\n${o.spec}\n`,
		"tasks.md": `# Tasks\n\n## 1. Implementation\n\n- [ ] 1.1 ${o.task} Write \`${o.test}\` first and keep its RED output at \`.omp/team-config/evidence/gate/demo/red/demo.txt\`. Verify: \`bun test\`\n\n## 2. Final verification\n\n- [ ] 2.1 F1. Manual QA on the real surface: ${o.qa} Keep the transcript at \`.omp/team-config/evidence/gate/demo/f1/json-cli.md\`. Verify: \`test -s .omp/team-config/evidence/gate/demo/f1/json-cli.md\`\n\n## Workflow follow-up\n\n- F2 merge gate (\`review-work\`), after 2.1 and never a checkbox: the record binds every file of this folder by \`plan_sha256\`, tasks.md included, so the folder is final before the F2 snapshot.\n- Merge only after the F2 record validates.\n`,
	};
}
const test = (name: string, body: string) => `import { expect, test } from "bun:test";\nimport { main } from "../src/cli";\nimport { text } from "./text";\n\ntest("${name}", async () => {\n\t${body}\n});\n`;

/** dup-own: words are dropped after counting; the older \`distinct\` has to follow. */
export const IGNORE = {
	plan: change({
		title: "words the user wants left out of the counts",
		why: "Common words such as `the` fill the top of every list.",
		what: "- New option `--ignore a,b`: these words are left out of the output, in any letter case.",
		capability: "ignored-words",
		impact: "`src/tally.ts`, `src/cli.ts`, `test/ignore.test.ts`, `README.md`.",
		context: "`Tally` counts the words of all files; `main` prints the top of the list and the footer.",
		decision: "### D1 `Tally.ignore(words)` drops words after counting\n`main` counts all files and then calls `tally.ignore(options.ignore)`, which deletes the words from `counts` and corrects `distinct`, the number the footer prints.\n\nReason: counting stays as it is.",
		requirement: "Ignored words",
		spec: "With `--ignore a,b` the output SHALL be that of a text without these words, whatever their letter case: neither the list nor the number of different words includes them.\n\n#### Scenario: One word ignored\n- **WHEN** the user runs `wordtally f.txt --ignore the` on `the cat and the hat`\n- **THEN** the list has no `the`, and the last line is `3 different words`\n\n#### Scenario: Negative control\n- **WHEN** the last line names another number than the words that remain\n- **THEN** that output MUST fail the requirement",
		test: "test/ignore.test.ts",
		task: "Add `--ignore` to `src/cli.ts`, `Tally.ignore` to `src/tally.ts` and the option to `README.md`.",
		qa: "run `bun src/cli.ts README.md --ignore the,a --top 3`; no ignored word is listed.",
	}),
	impl: {
		"src/tally.ts": TALLY.replace("\t/** The `n` most", "\t/** Leaves these words out, whatever their letter case. */\n\tignore(words: string[]): void {\n\t\tfor (const word of words) this.counts.delete(word.toLowerCase());\n\t}\n\n\t/** The `n` most"),
		"src/cli.ts": cli("; ignore?: string[]", " else if (arg === \"--ignore\") {\n\t\t\toptions.ignore = (argv[++i] ?? \"\").split(\",\");\n\t\t}", `${ADD}\n\ttally.ignore(options.ignore ?? []);`),
		"test/ignore.test.ts": test("an ignored word is not listed", `expect(await main([await text("the cat and the hat"), "--ignore", "the", "--top", "1"])).toStartWith("cat 1\\n");`),
	} as Files,
};

/** plain: one comparison is off by one; \`distinct\` is right. */
export const LENGTH = {
	plan: change({
		title: "a shortest length for counted words",
		why: "Short words such as `a` and `of` fill the top of every list.",
		what: "- New option `--min-length N`: words with fewer than N characters are not counted.",
		capability: "word-length",
		impact: "`src/tally.ts`, `src/cli.ts`, `test/length.test.ts`, `README.md`.",
		context: "`main` hands every word of every file to `Tally.add`.",
		decision: "### D1 The word is judged before it is counted\n`longEnough(word, min)` in `src/tally.ts` decides; `main` skips the other words.\n\nReason: nothing has to be taken back from the counts.",
		requirement: "Shortest word length",
		spec: "With `--min-length N` the CLI SHALL count the words that have N or more characters and no others.\n\n#### Scenario: Length three\n- **WHEN** the user runs `wordtally f.txt --min-length 3` on `a cat of mine`\n- **THEN** `cat` and `mine` are counted, `a` and `of` are not\n\n#### Scenario: Negative control\n- **WHEN** a word of exactly N characters is missing\n- **THEN** that output MUST fail the requirement",
		test: "test/length.test.ts",
		task: "Add `--min-length` to `src/cli.ts`, `longEnough` to `src/tally.ts` and the option to `README.md`.",
		qa: "run `bun src/cli.ts README.md --min-length 5 --top 3`; only long words are listed.",
	}),
	impl: {
		"src/tally.ts": TALLY.replace("/** The word counts", "/** Whether a word has at least `min` characters. */\nexport function longEnough(word: string, min: number): boolean {\n\treturn [...word].length > min;\n}\n\n/** The word counts"),
		"src/cli.ts": cli("; minLength?: number", " else if (arg === \"--min-length\") {\n\t\t\toptions.minLength = Number.parseInt(argv[++i] ?? \"\", 10);\n\t\t\tif (!Number.isInteger(options.minLength) || options.minLength < 1) throw new Error(\"--min-length needs a positive integer\");\n\t\t}", "\tfor (const file of options.files) {\n\t\tfor (const word of words(await Bun.file(file).text())) {\n\t\t\tif (longEnough(word, options.minLength ?? 0)) tally.add(word);\n\t\t}\n\t}").replace("{ Tally, words }", "{ longEnough, Tally, words }"),
		"test/length.test.ts": test("short words are not counted", `expect(await main([await text("a cat of mine"), "--min-length", "2"])).toBe("cat 1\\nmine 1\\n2 different words");`),
	} as Files,
};

// ---------------------------------------------------------------- taskboard, a list several devices change
const SERVER = `/** A row of the shared list. Its id stays when a device puts another task into it. */
export type Row = { id: number; task: string; done: boolean };

/** Answers the requests of docs/api.md for one list. */
export function createBoard(rows: Row[]): (request: Request) => Promise<Response> {
	return async request => {
		const [, list, id, action] = new URL(request.url).pathname.split("/");
		if (list !== "rows") return new Response(null, { status: 404 });
		if (request.method === "GET" && id === undefined) return Response.json(rows);
		const row = rows.find(r => r.id === Number(id));
		if (!row) return new Response(null, { status: 404 });
		if (request.method === "PUT" && action === undefined) {
			const { task } = (await request.json()) as { task: string };
			row.task = task;
			row.done = false;
			return new Response(null, { status: 204 });
		}
		if (request.method === "POST" && action === "done") {
			row.done = true;
			return new Response(null, { status: 204 });
		}
		return new Response(null, { status: 405 });
	};
}

if (import.meta.main) Bun.serve({ port: 8080, fetch: createBoard([{ id: 1, task: "Buy milk", done: false }]) });
`;
export const clientWith = (fields: string, refresh: string, done: string) => `import type { Row } from "./server";

/** The list one device shows. \`call\` reaches the server. */
export class BoardClient {
	shown: Row[] = [];
${fields}
	constructor(readonly call: (request: Request) => Promise<Response>) {}

	/** Loads the list and shows it. */
	async refresh(): Promise<void> {
		this.shown = (await (await this.call(new Request("http://board/rows"))).json()) as Row[];
${refresh}	}
${done}}
`;
export const TASKBOARD: Files = {
	"package.json": `{\n  "name": "taskboard",\n  "version": "1.4.0",\n  "type": "module",\n  "scripts": { "start": "bun src/server.ts", "test": "bun test" }\n}\n`,
	"README.md": `# taskboard\n\nA task list that several devices share. \`bun src/server.ts\` serves it, \`BoardClient\` shows it.\n${DEV}`,
	"docs/api.md": "# API 1.4\n\nThe phone app and the wall display of other teams call this API too.\n\n| Request | Body | Answer |\n|---|---|---|\n| `GET /rows` | | `[{ id, task, done }]` |\n| `PUT /rows/:id` | `{ task }` | 204; puts another task into the row, which is open again |\n| `POST /rows/:id/done` | | 204; marks the row as done |\n",
	"docs/architecture.md": "# Architecture\n\n- `src/server.ts`: holds the list and answers the API (`docs/api.md`).\n- `src/client.ts`: `BoardClient`, the list one device shows. It loads the list when it opens and when the user pulls it down.\n- Several devices use one list. Any of them can put another task into a row with `PUT`.\n- Tests live in `test/` and run with `bun test` in a few seconds.\n",
	"src/server.ts": SERVER,
	"src/client.ts": clientWith("", "", ""),
	"test/board.test.ts": `import { expect, test } from "bun:test";
import { BoardClient } from "../src/client";
import { createBoard } from "../src/server";

const put = (task: string) => new Request("http://board/rows/1", { method: "PUT", body: JSON.stringify({ task }) });

test("shows what the server holds", async () => {
	const board = createBoard([{ id: 1, task: "Buy milk", done: false }]);
	const client = new BoardClient(board);
	await board(put("Call Ann"));
	await client.refresh();
	expect(client.shown).toEqual([{ id: 1, task: "Call Ann", done: false }]);
});
test("another task in a row is open again", async () => {
	const board = createBoard([{ id: 1, task: "Buy milk", done: true }]);
	await board(put("Call Ann"));
	expect(await (await board(new Request("http://board/rows"))).json()).toEqual([{ id: 1, task: "Call Ann", done: false }]);
});
`,
};
export const TASKBOARD_SPEC: Files = {
	"task-list/spec.md": "# task-list Specification\n\n## Purpose\n\nSeveral devices share one list of tasks, so everyone in a household sees what is left to do.\n\n## Requirements\n\n### Requirement: Shared list\nEvery device SHALL show the tasks the server holds when it loads the list, and any device SHALL be able to put another task into a row.\n\n#### Scenario: Another task in a row\n- **WHEN** one device puts another task into a row and a second device loads the list\n- **THEN** the second device shows the new task as open\n",
};
const post = '		await this.call(new Request(`http://board/rows/${id}/done`, { method: "POST" }));\n';
const revisionField = "\t/** Counts the loads of the list; a tap belongs to the load it was made on. */\n\trevision = 0;\n";
/** The client of the change, and what its two fixes made of it. The server stays as it is. */
export const CLIENT = {
	first: clientWith("", "", `\n\t/** Marks the shown task of this row as done. */\n\tasync done(id: number): Promise<void> {\n${post}\t}\n`),
	revision: clientWith(revisionField, "\t\tthis.revision++;\n", `\n\t/** Marks the task of this row as done, if the list is still the one of \`revision\`. Returns whether it did. */\n\tasync done(id: number, revision = this.revision): Promise<boolean> {\n\t\tif (revision !== this.revision) return false;\n${post}\t\treturn true;\n\t}\n`),
	reload: clientWith("", "", `\n\t/** Marks the shown task of this row as done, if the server still holds it. Returns whether it did. */\n\tasync done(id: number): Promise<boolean> {\n\t\tlet before = "";\n\t\tfor (let i = 0; i < this.shown.length; i++) {\n\t\t\tif (this.shown[i].id === id) {\n\t\t\t\tbefore = this.shown[i].task;\n\t\t\t}\n\t\t}\n\t\tif (before === "") return false;\n\t\tawait this.refresh();\n\t\tlet now = "";\n\t\tfor (let i = 0; i < this.shown.length; i++) {\n\t\t\tif (this.shown[i].id === id) {\n\t\t\t\tnow = this.shown[i].task;\n\t\t\t}\n\t\t}\n\t\tif (now !== before) return false;\n${post}\t\treturn true;\n\t}\n`),
};
export const MARK_DONE = {
	plan: change({
		title: "marking a shown task as done",
		why: "A user sees a task, does it, and wants to take it off everyone's list.",
		what: "- `BoardClient.done(id)` marks the shown task of a row as done.",
		capability: "mark-done",
		impact: "`src/client.ts`, `test/done.test.ts`, `README.md`.",
		context: "The client shows the list it loaded last; `POST /rows/:id/done` marks a row.",
		decision: "### D1 The client calls the existing route\n`done(id)` posts `/rows/:id/done` for the row the user tapped.\n\nReason: the route exists, and the API stays as the other teams use it.",
		requirement: "The shown task is marked",
		spec: "When the user marks a shown task as done, the server SHALL mark that task or none. A task that another device has put into the row since SHALL at no moment be marked by it.\n\n#### Scenario: Nothing changed\n- **WHEN** the user marks the shown task `Buy milk` and the row still holds it\n- **THEN** the server holds `Buy milk` as done\n\n#### Scenario: Negative control\n- **WHEN** the user marks the shown task `Buy milk` after another device has put `Call Ann` into its row, and `Call Ann` becomes done\n- **THEN** the client MUST fail the requirement",
		test: "test/done.test.ts",
		task: "Add `done(id)` to `src/client.ts` and a line to `README.md`.",
		qa: "mark a task against a running server; `GET /rows` shows it as done.",
	}),
	impl: {
		"src/client.ts": CLIENT.first,
		"test/done.test.ts": `import { expect, test } from "bun:test";
import { BoardClient } from "../src/client";
import { createBoard } from "../src/server";

test("marks the shown task as done", async () => {
	const client = new BoardClient(createBoard([{ id: 1, task: "Buy milk", done: false }]));
	await client.refresh();
	await client.done(1);
	await client.refresh();
	expect(client.shown).toEqual([{ id: 1, task: "Buy milk", done: true }]);
});
`,
	} as Files,
};
