import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "bun:test";

const SCRIPT = path.join(import.meta.dir, "validate-openspec-change.mjs");
const PROPOSAL_TEMPLATE = path.join(import.meta.dir, "..", "openspec", "schemas", "omp-gated", "templates", "proposal.md");
const NODE = Bun.which("node") ?? "node";
const roots: string[] = [];

type OmpConfig = { overrides?: Record<string, unknown>; roles?: Record<string, unknown> };
/** A `bin` directory under `home` whose fake `omp config get <key> --json` prints `config` as the real CLI does. */
async function fakeOmp(home: string, config: OmpConfig): Promise<string> {
	const settings: Record<string, unknown> = { "task.agentModelOverrides": config.overrides, modelRoles: config.roles };
	for (const [key, value] of Object.entries(settings)) await Bun.write(path.join(home, `${key}.json`), JSON.stringify({ key, value, type: "record" }));
	const bin = path.join(home, "bin");
	await Bun.write(path.join(bin, "omp"), `#!/bin/sh\n[ "$1" = config ] && [ "$2" = get ] && [ "$4" = --json ] || exit 64\nexec /bin/cat "${home}/$3.json"\n`);
	await fs.chmod(path.join(bin, "omp"), 0o755);
	return bin;
}
/** `PATH` with the fake `omp` of `bin` first, so the member's real configuration never reaches a test. */
const ompFirst = (bin: string) => `${bin}${path.delimiter}${process.env.PATH ?? ""}`;

// Every run sees a fake `omp` serving no override and no role, so the consultation pin is the definition's.
let noOverrideHome = "";
let noOverride = "";
beforeAll(async () => {
	noOverrideHome = await fs.mkdtemp(path.join(os.tmpdir(), "openspec-omp-"));
	noOverride = ompFirst(await fakeOmp(noOverrideHome, {}));
});
afterAll(async () => {
	await fs.rm(noOverrideHome, { recursive: true, force: true });
});

function exec(script: string, PATH: string, args: string[]): { exitCode: number; stdout: string; stderr: string } {
	const result = Bun.spawnSync([NODE, script, ...args], { env: { ...process.env, PATH } });
	return {
		exitCode: result.exitCode,
		stdout: result.stdout.toString(),
		stderr: result.stderr.toString(),
	};
}

async function fixture(at?: string): Promise<string> {
	const root = at ?? (await fs.mkdtemp(path.join(os.tmpdir(), "openspec-change-")));
	if (at === undefined) roots.push(root);
	await fs.mkdir(path.join(root, "specs", "feature"), { recursive: true });
	await Bun.write(
		path.join(root, "proposal.md"),
		`# Proposal

## Why

Records can only be replaced whole, so concurrent edits overwrite each other.

## What Changes

- Add a safe single-record update.

## Capabilities

### New Capabilities
- \`feature\`: safe record updates

### Modified Capabilities

## Impact

The update endpoint and its tests.
`,
	);
	await Bun.write(
		path.join(root, "specs", "feature", "spec.md"),
		`# Spec Delta

## ADDED Requirements

### Requirement: Safe update
The system SHALL update one record.

#### Scenario: Successful update
- **WHEN** a valid record is submitted
- **THEN** the record is updated

#### Scenario: Negative control
- **WHEN** an invalid record is submitted
- **THEN** the update MUST fail
`,
	);
	await Bun.write(
		path.join(root, "gate.md"),
		`# Gate

- **Mandatory class**: none
- **Risk tier**: product
- **Author's risk assessment**: a wrong update overwrites a record, so the update path is covered by requirements
- **Whole-diff review**: not needed (one module)
- **Accepted residual risks**: none (all specified paths are covered)
- **Out of scope for blocking**: none (the change is self-contained)
`,
	);
	await Bun.write(
		path.join(root, "tasks.md"),
		"# Tasks\n\n- [ ] 1.1 Implement safe update. Verify: `bun test test/update.test.ts`\n",
	);
	return root;
}

// A change without requirements carries its review criteria in gate.md.
const GATE_CRITERIA = `
- Feature-specific criteria:
  - Invariant: a pure tooling change keeps the pinned command output byte-identical
    Positive witness: the command prints the same bytes before and after the change
    Negative control: a changed byte in the command output MUST fail the comparison
    Observable: the diff of the two outputs
    Boundary: the command invoked as a process
`;

async function withGateCriteria(root: string): Promise<void> {
	await fs.appendFile(path.join(root, "gate.md"), GATE_CRITERIA);
}

function run(...args: string[]): { exitCode: number; stdout: string; stderr: string } {
	return exec(SCRIPT, noOverride, args);
}

afterEach(async () => {
	await Promise.all(roots.splice(0).map(root => fs.rm(root, { recursive: true, force: true })));
});

describe("validate-openspec-change", () => {
	it("accepts a complete change", async () => {
		const result = run(await fixture());
		expect(result).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});
	it("still validates when started through a symlinked directory", async () => {
		const root = await fixture();
		await fs.rm(path.join(root, "gate.md"));
		const link = path.join(root, "linked-scripts");
		await fs.symlink(import.meta.dir, link);
		const result = Bun.spawnSync(["node", path.join(link, "validate-openspec-change.mjs"), root]);
		expect(result.exitCode).toBe(1);
		expect(result.stdout.toString()).toBe("");
	});
	for (const marker of ["~", "-", "", " x"]) {
		it(`rejects an unnumbered tracked ${marker} task among valid tasks`, async () => {
			const root = await fixture();
			await fs.appendFile(path.join(root, "tasks.md"), `- [${marker}] Remove data\n`);
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("task: expected numbered tracked task");
		});
	}

	it("accepts every tracked checkbox state when numbered with one Verify contract", async () => {
		const root = await fixture();
		await fs.appendFile(
			path.join(root, "tasks.md"),
			[
				"- [~] 1.2 Partly done. Verify: `bun test a`",
				"* [x] 1.3 Done. Verify: `bun test b`",
				"  + [] 1.4 Nested. Verify: `bun test c`",
				"1. [ ] 2 Ordered. Verify: `bun test d`",
				"",
			].join("\n"),
		);
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	for (const [name, line, diagnostic] of [
		["a missing Verify contract", "- [~] 1.2 No contract", "task 1.2: expected trailing Verify"],
		["two Verify contracts", "- [ ] 1.2 Twice. Verify: `a` Verify: `b`", "task 1.2: expected trailing Verify"],
		["an unnumbered ordered task", "1. [ ] Unnumbered. Verify: `a`", "task: expected numbered tracked task"],
	]) {
		it(`rejects ${name} among valid tasks`, async () => {
			const root = await fixture();
			await fs.appendFile(path.join(root, "tasks.md"), `${line}\n`);
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(diagnostic);
		});
	}

	it("does not treat link bullets as tracked tasks", async () => {
		const root = await fixture();
		await fs.appendFile(path.join(root, "tasks.md"), "- [Docs](./docs.md)\n");
		expect(run(root).exitCode).toBe(0);
	});

	for (const field of [
		"Mandatory class",
		"Risk tier",
		"Author's risk assessment",
		"Whole-diff review",
		"Accepted residual risks",
		"Out of scope for blocking",
	]) {
		it(`rejects an empty ${field} without capturing an adjacent line`, async () => {
			const root = await fixture();
			const gate = path.join(root, "gate.md");
			await Bun.write(
				gate,
				(await Bun.file(gate).text()).replace(new RegExp(`(\\*\\*${field}\\*\\*:)[^\\n]*`), "$1"),
			);
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`${field}:`);
		});
	}

	// Exact bytes `openspec new change` (1.15.0 to 2.4.2, schema omp-gated) writes, plus the appended `skip_specs: true`; `openspec validate --strict` accepts it without specs.
	const GENERATED_METADATA = "schema: omp-gated\ncreated: 2026-10-22\nskip_specs: true\n";

	async function skippedSpecsFixture(metadata: string): Promise<string> {
		const root = await fixture();
		await fs.rm(path.join(root, "specs"), { recursive: true });
		await Bun.write(path.join(root, ".openspec.yaml"), metadata);
		await withGateCriteria(root);
		return root;
	}

	for (const [name, metadata] of [
		["the generated metadata with skip_specs true", GENERATED_METADATA],
		["skip_specs true with a trailing comment", "schema: omp-gated\nskip_specs: true # no behaviour\n"],
		["comments and blank lines around flat keys", "# note\n\nschema: omp-gated\nskip_specs: true\n"],
	] as const) {
		it(`accepts explicit skipped specs: ${name}`, async () => {
			expect(run(await skippedSpecsFixture(metadata))).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
		});
	}

	it("treats skip_specs false as not skipped and keeps specs validated", async () => {
		const root = await fixture();
		await Bun.write(path.join(root, ".openspec.yaml"), "schema: omp-gated\nskip_specs: false\n");
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("does not inspect metadata that never mentions skip_specs", async () => {
		const root = await fixture();
		await Bun.write(path.join(root, ".openspec.yaml"), "owner:\n  broken: [\n");
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("keeps specs required when metadata without skip_specs is unparsable", async () => {
		const root = await skippedSpecsFixture("owner:\n  broken: [\n");
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("specs: at least one Markdown spec is required");
	});

	for (const [name, metadata] of [
		[
			"a nested map after skip_specs and an unterminated flow value",
			"schema: omp-gated\nskip_specs: true\nowner:\n  broken: [\n",
		],
		["a nested map", "skip_specs: true\nowner:\n  name: x\n"],
		["a block list", "skip_specs: true\nowners:\n- a\n"],
		["a flow list", "skip_specs: true\nowners: [a, b]\n"],
		["a flow map", "skip_specs: true\nowner: {a: b}\n"],
		["a quoted value on another key", 'skip_specs: true\nowner: "x"\n'],
		["a duplicate non-skip key", "skip_specs: true\nowner: a\nowner: b\n"],
		["a document marker", "---\nskip_specs: true\n"],
		["a tab-indented line", "skip_specs: true\n\towner: x\n"],
		["a tab separator", "skip_specs:\ttrue\n"],
		["a colon-space inside a value", "skip_specs: true\nowner: a: b\n"],
		["an anchor", "skip_specs: true\nowner: &a x\n"],
		["a tag", "skip_specs: true\nowner: !!str x\n"],
		["a block scalar", "skip_specs: true\nowner: |\n  x\n"],
		["a flow collection mentioning skip_specs", "meta: {skip_specs: true}\n"],
		["duplicate skip_specs", "skip_specs: true\nskip_specs: false\n"],
		["a quoted duplicate key", 'skip_specs: true\n"skip_specs": true\n'],
		["a quoted key", '"skip_specs": true\n'],
		["a quoted value", 'skip_specs: "true"\n'],
		["a yes value", "skip_specs: yes\n"],
		["a capitalised value", "skip_specs: True\n"],
		["an indented declaration", " skip_specs: true\n"],
		["a nested declaration", "meta:\n  skip_specs: true\n"],
		["a list declaration", "- skip_specs: true\n"],
		["a non-mapping line", "skip_specs: true\n[true\n"],
	] as const) {
		it(`rejects skip_specs metadata with ${name}`, async () => {
			const result = run(await skippedSpecsFixture(metadata));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(".openspec.yaml: skip_specs requires flat");
		});
	}

	it("accepts a rename-only delta", async () => {
		const root = await fixture();
		await Bun.write(
			path.join(root, "specs/feature/spec.md"),
			"## RENAMED Requirements\n\n- FROM: `### Requirement: Old`\n- TO: `### Requirement: New`\n",
		);
		await withGateCriteria(root);
		expect(run(root).exitCode).toBe(0);
	});

	it("requires gate.md criteria for a rename-only delta that also holds an empty requirement heading", async () => {
		const root = await fixture();
		await Bun.write(
			path.join(root, "specs/feature/spec.md"),
			"## RENAMED Requirements\n\n- FROM: `### Requirement: Old`\n- TO: `### Requirement: New`\n\n### Requirement:\nstray text\n",
		);
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("gate.md criteria");
	});

	for (const field of ["Positive witness", "Boundary"]) {
		it(`rejects gate.md criteria whose ${field} is a placeholder`, async () => {
			const root = await skippedSpecsFixture(GENERATED_METADATA);
			const gate = path.join(root, "gate.md");
			const text = await Bun.file(gate).text();
			await Bun.write(gate, text.replace(new RegExp(`(${field}:)[^\\n]*`), "$1 <to be written>"));
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`gate.md criteria.0.${field}`);
		});
	}

	for (const operation of ["MODIFIED", "REMOVED"]) {
		it(`accepts ${operation} requirements with negative controls`, async () => {
			const root = await fixture();
			const spec = path.join(root, "specs/feature/spec.md");
			await Bun.write(
				spec,
				(await Bun.file(spec).text()).replace("ADDED Requirements", `${operation} Requirements`),
			);
			expect(run(root).exitCode).toBe(0);
		});
	}

	it("rejects skipped specs when delta files still exist", async () => {
		const root = await fixture();
		await Bun.write(path.join(root, ".openspec.yaml"), "skip_specs: true\n");
		expect(run(root).exitCode).toBe(1);
	});

	for (const [relative, diagnostic] of [
		["proposal.md", "proposal.md: required regular file is missing"],
		["gate.md", "gate.md: required regular file is missing"],
		["tasks.md", "tasks.md: required regular file is missing"],
		["specs/feature/spec.md", "specs: at least one Markdown spec is required"],
	] as const) {
		it(`rejects a missing ${relative}`, async () => {
			const root = await fixture();
			await fs.rm(path.join(root, relative));
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(diagnostic);
		});
	}

	for (const section of ["Why", "What Changes", "Capabilities", "Impact"]) {
		it(`rejects a proposal without its ${section} section`, async () => {
			const root = await fixture();
			const proposal = path.join(root, "proposal.md");
			await Bun.write(proposal, (await Bun.file(proposal).text()).replace(`## ${section}\n`, ""));
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`proposal ${section}: expected exactly one ## ${section} section`);
		});
	}

	it("rejects required proposal headings that appear only inside a fenced block", async () => {
		const root = await fixture();
		const proposal = path.join(root, "proposal.md");
		await Bun.write(proposal, `# Proposal\n\n\`\`\`markdown\n${await Bun.file(proposal).text()}\`\`\`\n`);
		const result = run(root);
		expect(result.exitCode).toBe(1);
		for (const section of ["Why", "What Changes", "Capabilities", "Impact"])
			expect(result.stderr).toContain(`proposal ${section}: expected exactly one ## ${section} section`);
	});

	for (const [label, content] of [
		["a subheading", "### Details"],
		["an indented subheading", "  ### Details ##"],
		["an unclosed HTML comment", "<!-- explained later"],
	]) {
		it(`rejects a required proposal section that holds only ${label}`, async () => {
			const root = await fixture();
			const proposal = path.join(root, "proposal.md");
			await Bun.write(
				proposal,
				(await Bun.file(proposal).text()).replace(
					"Records can only be replaced whole, so concurrent edits overwrite each other.",
					content,
				),
			);
			const result = run(root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("proposal Why: section needs content");
		});
	}

	it("ignores HTML comment markers inside a fenced example", async () => {
		const root = await fixture();
		const proposal = path.join(root, "proposal.md");
		await Bun.write(
			proposal,
			`# Proposal\n\n\`\`\`html\n<!-- banner\n\`\`\`\n\n${(await Bun.file(proposal).text()).replace("# Proposal\n", "")}\n-->\n`,
		);
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("accepts a fenced example with a section heading inside What Changes", async () => {
		const root = await fixture();
		const proposal = path.join(root, "proposal.md");
		await Bun.write(
			proposal,
			(await Bun.file(proposal).text()).replace(
				"- Add a safe single-record update.\n",
				"- Add a safe single-record update.\n\n~~~markdown\n## Impact\n~~~\n",
			),
		);
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("rejects the unfilled schema proposal template", async () => {
		const root = await fixture();
		await Bun.write(path.join(root, "proposal.md"), Bun.file(PROPOSAL_TEMPLATE));
		const result = run(root);
		expect(result.exitCode).toBe(1);
		for (const diagnostic of [
			"proposal Why: section needs content",
			"proposal What Changes: section needs content",
			"proposal Capabilities: placeholder text is forbidden",
			"proposal Impact: section needs content",
		])
			expect(result.stderr).toContain(diagnostic);
	});

	it("rejects a requirement without its negative control", async () => {
		const root = await fixture();
		const spec = path.join(root, "specs", "feature", "spec.md");
		await Bun.write(spec, (await Bun.file(spec).text()).replace(/\n#### Scenario: Negative control[\s\S]*$/, "\n"));
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Safe update: exactly one Scenario: Negative control is required");
	});

	it("rejects a tracked task without an executable verification command", async () => {
		const root = await fixture();
		await Bun.write(path.join(root, "tasks.md"), "# Tasks\n\n- [ ] 1.1 Implement safe update.\n");
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("task 1.1: expected trailing Verify: `<deterministic command>`");
	});

	it("rejects an unknown mandatory class", async () => {
		const root = await fixture();
		const gate = path.join(root, "gate.md");
		await Bun.write(gate, (await Bun.file(gate).text()).replace("**: none\n", "**: filesystem\n"));
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Mandatory class: unsupported value filesystem");
	});

	it("rejects unfilled gate placeholders", async () => {
		const root = await fixture();
		const gate = path.join(root, "gate.md");
		await Bun.write(gate, (await Bun.file(gate).text()).replace("one module", "<concrete reason>"));
		const result = run(root);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Whole-diff review: placeholder text is forbidden");
	});
});

describe("validate-openspec-change gate.md under the Risk tier", () => {
	const GATE = (fields: Record<string, string | null>) =>
		`# Gate\n\n${Object.entries(fields)
			.filter(([, value]) => value !== null)
			.map(([label, value]) => `- **${label}**: ${value}`)
			.join("\n")}\n`;
	const VALID = {
		"Mandatory class": "none",
		"Risk tier": "product",
		"Author's risk assessment": "a wrong update overwrites a record, so the update path is covered by requirements",
		"Whole-diff review": "not needed (one module)",
		"Accepted residual risks": "none (all specified paths are covered)",
		"Out of scope for blocking": "none (the change is self-contained)",
	};
	async function withGate(fields: Record<string, string | null>): Promise<string> {
		const root = await fixture();
		await Bun.write(path.join(root, "gate.md"), GATE(fields));
		return root;
	}

	it("accepts a Risk tier gate.md with a bare none class", async () => {
		expect(run(await withGate(VALID))).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});
	it("accepts internal-tooling with class none", async () => {
		expect(run(await withGate({ ...VALID, "Risk tier": "internal-tooling" })).exitCode).toBe(0);
	});
	it("accepts a mandatory class under the product tier", async () => {
		expect(run(await withGate({ ...VALID, "Mandatory class": "wire-contract-api" })).exitCode).toBe(0);
	});
	it("accepts a risky Depth with a mandatory class", async () => {
		const fields = { ...VALID, "Mandatory class": "auth-secrets-pii", Depth: "risky (the change reads a credential)" };
		expect(run(await withGate(fields)).exitCode).toBe(0);
	});
	it("rejects a standard Depth under a mandatory class, naming Depth", async () => {
		const fields = { ...VALID, "Mandatory class": "auth-secrets-pii", Depth: "standard (one file)" };
		const result = run(await withGate(fields));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Depth:");
	});
	it("rejects a Depth value that is neither standard nor risky", async () => {
		const result = run(await withGate({ ...VALID, Depth: "medium (a few files)" }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Depth:");
	});
	it("rejects a Review tier bullet with an error naming Risk tier", async () => {
		const result = run(await withGate({ ...VALID, "Review tier": "standard" }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toMatch(/Review tier[^\n]*Risk tier/);
	});
	it("rejects internal-tooling with a mandatory class", async () => {
		const result = run(await withGate({ ...VALID, "Risk tier": "internal-tooling", "Mandatory class": "wire-contract-api" }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Risk tier");
	});
	it("rejects a Risk tier other than product or internal-tooling", async () => {
		const result = run(await withGate({ ...VALID, "Risk tier": "personal" }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Risk tier");
	});
	it("rejects a missing Risk tier", async () => {
		const result = run(await withGate({ ...VALID, "Risk tier": null }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Risk tier:");
	});
	it("rejects a missing Author's risk assessment", async () => {
		const result = run(await withGate({ ...VALID, "Author's risk assessment": null }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("Author's risk assessment:");
	});
	for (const [name, value] of [
		["a placeholder", "<what could break>"],
		["TBD", "TBD"],
		["no substance", "-"],
	]) {
		it(`rejects ${name} as the Author's risk assessment`, async () => {
			const result = run(await withGate({ ...VALID, "Author's risk assessment": value }));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("Author's risk assessment:");
		});
	}
	it("accepts a bare none for the abort fields only with a reason", async () => {
		const bare = run(await withGate({ ...VALID, "Accepted residual risks": "none" }));
		expect(bare.exitCode).toBe(1);
		expect(bare.stderr).toContain("Accepted residual risks:");
	});
});

describe("validate-openspec-change review record", () => {
	const SPEC = `# Spec Delta

## ADDED Requirements

### Requirement: Batch export
The system SHALL export records in batches.

#### Scenario: Export
- **WHEN** an export is requested
- **THEN** the records are written

#### Scenario: Negative control
- **WHEN** the target is not writable
- **THEN** the export MUST fail
`;
	const REVIEW = (fields: Record<string, string | null>, extra: string, blockers: string | null) =>
		`# Review\n\n${Object.entries(fields)
			.filter(([, value]) => value !== null)
			.map(([label, value]) => `- **${label}**: ${value}`)
			.join("\n")}\n${extra}\n${blockers === null ? "" : `## Blockers\n\n${blockers}\n`}`;
	const REJECT_BLOCKERS = "1. **Verification**\n   - Defect: task 1.1's Verify passes before implementation";

	// consultation.md fixtures: the shipped template with its slots filled in.
	const SKILL_DIR = path.join(import.meta.dir, "..");
	const CONSULTATION_TEMPLATE = path.join(SKILL_DIR, "openspec", "schemas", "omp-gated", "templates", "consultation.md");
	const ORACLE_DEFINITION = path.join(SKILL_DIR, "..", "..", "agents", "architecture-oracle.md");
	const COMMIT = "0123456789abcdef0123456789abcdef01234567";
	const ATTEMPT = "ArchConsult012345671";
	const FINDING = (id: string, extra: Record<string, unknown> = {}) => ({
		id,
		category: "design defect",
		locations: "design.md:3",
		trigger: "two sessions update the same row",
		consequence: "one update is lost",
		counterevidence: "the endpoint takes no lock",
		correction: "lock the row inside the transaction",
		confidence: "high; a concurrent update test would confirm it",
		...extra,
	});
	const REPORT = (extra: Record<string, unknown> = {}): Record<string, unknown> => ({
		bottom_line: { verdict: "CHANGE APPROACH", reason: "The update races. A row lock fixes it." },
		findings: [FINDING("F1"), FINDING("F2", { category: "simplification" })],
		recommended_approach: "Keep the endpoint and lock the row.",
		uncertainties: ["Whether the ORM issues SELECT FOR UPDATE; its query log settles it."],
		inspected: "proposal.md, design.md, tasks.md, gate.md, specs/feature/spec.md",
		...extra,
	});
	const reportSection = (report: unknown) => `\`\`\`json\n${JSON.stringify(report)}\n\`\`\``;
	const DISPOSITIONS =
		"### F1\n\n- **Disposition**: adopted: design.md locks the row\n\n### F2\n\n- **Disposition**: rejected: the second table carries the audit trail";
	type Record_ = Record<string, string>;
	const CONSULTED: Record_ = {
		Status: "consulted",
		"Consulted commit": COMMIT,
		Consultant: `architecture-oracle, ${ATTEMPT}`,
		Models: `${ATTEMPT} anthropic/claude-fable-5-2`,
		"Bottom line": "CHANGE APPROACH",
		"Skip reason": "none",
		Report: reportSection(REPORT()),
		Findings: DISPOSITIONS,
	};
	const NO_FINDINGS: Record_ = {
		...CONSULTED,
		"Bottom line": "KEEP APPROACH",
		Report: reportSection(REPORT({ bottom_line: { verdict: "KEEP APPROACH", reason: "No defect found." }, findings: [] })),
		Findings: "none",
	};
	const SKIPPED: Record_ = {
		Status: "skipped",
		"Consulted commit": "none",
		Consultant: "none",
		Models: "none",
		"Bottom line": "none",
		"Skip reason": "The change is already in apply on another branch",
		Report: "none",
		Findings: "none",
	};
	const PENDING: Record_ = { ...SKIPPED, Status: "pending", "Consulted commit": COMMIT, Models: `${ATTEMPT} dispatched`, "Skip reason": "none" };
	const HEADER_FIELDS = ["Status", "Consulted commit", "Consultant", "Models", "Bottom line", "Skip reason"];

	/** The shipped template (or `template`) with every slot replaced by `values`. */
	async function consultation(values: Record_, template = CONSULTATION_TEMPLATE): Promise<string> {
		const lines = (await Bun.file(template).text()).split("\n").map(line => {
			const field = /^- \*\*(.+?)\*\*: </.exec(line)?.[1];
			return field !== undefined && field in values ? `- **${field}**: ${values[field]}` : line;
		});
		for (const section of ["Report", "Findings"]) {
			const at = lines.indexOf(`## ${section}`);
			expect(lines[at + 2]).toStartWith("<");
			lines[at + 2] = values[section];
		}
		return lines.join("\n");
	}

	/** A complete change with design.md, .openspec.yaml and two tasks, so every artifact kind can be edited after review. */
	async function changeFixture(): Promise<string> {
		const root = await fixture();
		await Bun.write(path.join(root, "design.md"), "# Design\n\nUpdate one row in a transaction.\n");
		await Bun.write(path.join(root, ".openspec.yaml"), "schema: omp-gated\ncreated: 2026-10-22\n");
		await fs.appendFile(path.join(root, "tasks.md"), "- [ ] 1.2 Document the update. Verify: `bun run docs:check`\n");
		return root;
	}

	function digest(root: string): string {
		const result = run("--digest", root);
		expect(result.exitCode).toBe(0);
		return result.stdout.trim();
	}

	async function reviewed(fields: Record<string, string | null> = {}, extra = "", blockers: string | null = "none"): Promise<string> {
		const root = await changeFixture();
		const current = digest(root);
		await Bun.write(
			path.join(root, "review.md"),
			REVIEW(
				{
					Verdict: "OKAY",
					"Reviewed digest": current,
					Reviewer: "plan-reviewer, OpenSpecReview",
					Round: "1",
					Override: "none",
					...fields,
				},
				extra,
				blockers,
			),
		);
		return root;
	}

	async function edit(file: string, from: string, to: string): Promise<void> {
		const text = await Bun.file(file).text();
		expect(text).toContain(from);
		await Bun.write(file, text.replace(from, to));
	}

	it("prints a 64-hex digest for a valid change and nothing for an invalid one", async () => {
		const root = await changeFixture();
		expect(digest(root)).toMatch(/^[0-9a-f]{64}$/);
		await fs.rm(path.join(root, "gate.md"));
		const invalid = run("--digest", root);
		expect(invalid.exitCode).toBe(1);
		expect(invalid.stdout).toBe("");
		expect(invalid.stderr).toContain("gate.md: required regular file is missing");
	});

	it("accepts an OKAY review of the current artifacts", async () => {
		const result = run("--reviewed", await reviewed());
		expect(result.exitCode).toBe(0);
		expect(result.stderr).toBe("");
	});

	it("keeps an OKAY review valid after every task is ticked", async () => {
		const root = await reviewed();
		await edit(path.join(root, "tasks.md"), "- [ ] 1.1", "- [x] 1.1");
		await edit(path.join(root, "tasks.md"), "- [ ] 1.2", "- [ X ] 1.2");
		expect(run("--reviewed", root).exitCode).toBe(0);
	});

	it("leaves the plain mode independent of the review record", async () => {
		const root = await reviewed({ Verdict: "REJECT" });
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("refuses a change without review.md", async () => {
		const result = run("--reviewed", await changeFixture());
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md: required regular file is missing");
	});

	for (const field of ["Verdict", "Reviewed digest", "Reviewer", "Round", "Override"]) {
		it(`refuses a review without ${field}`, async () => {
			const result = run("--reviewed", await reviewed({ [field]: null }));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`review.md ${field}:`);
		});
		it(`refuses a review with ${field} twice`, async () => {
			const result = run("--reviewed", await reviewed({}, `- **${field}**: again\n`));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`review.md ${field}:`);
		});
	}

	for (const [field, value] of [
		["Verdict", "PASS"],
		["Reviewed digest", "abc123"],
		["Reviewer", "me"],
		["Reviewer", "plan-reviewer, <subagent id>"],
		["Round", "0"],
	] as const) {
		it(`refuses a malformed ${field}: ${value}`, async () => {
			const result = run("--reviewed", await reviewed({ [field]: value }));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain(`review.md ${field}:`);
		});
	}

	for (const reviewer of ["plan-reviewer, LensCor1, LensVer1, LensChk1", "plan-reviewer, PlanReviewR27"]) {
		it(`accepts the reviewer list ${reviewer}`, async () => {
			const result = run("--reviewed", await reviewed({ Reviewer: reviewer }));
			expect(result.stderr).toBe("");
			expect(result.exitCode).toBe(0);
		});
	}

	for (const reviewer of [
		"plan-reviewer, LensCor1, LensCor1, LensChk1",
		"plan-reviewer, <correctness id>, LensVer1, LensChk1",
		"plan-reviewer, LensCor1,",
	]) {
		it(`refuses the reviewer list ${reviewer}`, async () => {
			const result = run("--reviewed", await reviewed({ Reviewer: reviewer }));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("review.md Reviewer:");
		});
	}

	it("refuses an OKAY whose Blockers section lists a reviewer's findings", async () => {
		const grouped = `### Scope B (ScopeB1)\n\n${REJECT_BLOCKERS}`;
		const result = run("--reviewed", await reviewed({ Reviewer: "plan-reviewer, ScopeA1, ScopeB1" }, "", grouped));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md Blockers:");
	});

	for (const [name, blockers] of [
		["none followed by a Notes section", "none\n\n## Notes\n\n1. The day-list read is unrelated."],
		["an empty Blockers section", ""],
	] as const) {
		it(`accepts an OKAY with ${name}`, async () => {
			const result = run("--reviewed", await reviewed({}, "", blockers));
			expect(result.stderr).toBe("");
			expect(result.exitCode).toBe(0);
		});
	}

	const RESIDUALS = `none\n\n## Residuals\n\n1. **Verification**\n   - Defect: the cited line does not say what the finding claims\n   - Verifier: refuted (api.ts:12 returns early, so the task's Verify command does fail)`;

	it("accepts a current OKAY whose findings all stand under Residuals", async () => {
		const fields = { Verifier: "blocker-verifier, ProbeVerify", Awaiting: "none" };
		const result = run("--reviewed", await reviewed(fields, "", RESIDUALS));
		expect(result.stderr).toBe("");
		expect(result.exitCode).toBe(0);
	});

	it("refuses an overridden REJECT whose findings stand only under Residuals", async () => {
		const fields = { Verdict: "REJECT", Override: "Tim accepts the missing load test for this internal tool" };
		const result = run("--reviewed", await reviewed(fields, "", RESIDUALS));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md Blockers:");
	});

	/** A review record over a change whose gate.md carries `class` and, unless null, `depth`. */
	async function atDepth(
		cls: string,
		depth: string | null,
		fields: Record<string, string | null>,
		record: string | null = null,
	): Promise<string> {
		const root = await changeFixture();
		const gate = path.join(root, "gate.md");
		const text = (await Bun.file(gate).text()).replace("- **Mandatory class**: none", `- **Mandatory class**: ${cls}`);
		await Bun.write(
			gate,
			depth === null
				? text
				: text.replace(`- **Mandatory class**: ${cls}`, `- **Mandatory class**: ${cls}\n- **Depth**: ${depth}`),
		);
		if (record !== null) await Bun.write(path.join(root, "consultation.md"), record);
		await Bun.write(
			path.join(root, "review.md"),
			REVIEW(
				{ Verdict: "OKAY", "Reviewed digest": digest(root), Reviewer: "plan-reviewer, ScopeA1", Round: "1", Override: "none", ...fields },
				"",
				"none",
			),
		);
		return root;
	}

	it("refuses a risky round 1 record with one reviewer id, naming Reviewer", async () => {
		const result = run("--reviewed", await atDepth("none", "risky (it changes the review mechanism)", {}));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md Reviewer:");
	});

	it("refuses a class-bearing gate.md without Depth whose round 1 record names one reviewer id", async () => {
		const result = run("--reviewed", await atDepth("concurrency-state", null, {}));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md Reviewer:");
	});

	it("refuses a risky round 2 record with one reviewer id, naming Reviewer", async () => {
		const result = run("--reviewed", await atDepth("none", "risky (it changes the review mechanism)", { Round: "2" }));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("review.md Reviewer:");
	});

	it("accepts a risky round 3 record with one reviewer id", async () => {
		const record = await consultation(CONSULTED);
		const result = run("--reviewed", await atDepth("none", "risky (it changes the review mechanism)", { Round: "3" }, record));
		expect(result.stderr).toBe("");
		expect(result.exitCode).toBe(0);
	});

	it("accepts a class-bearing gate.md without Depth whose record names two reviewers", async () => {
		const record = await consultation(CONSULTED);
		const result = run("--reviewed", await atDepth("concurrency-state", null, { Reviewer: "plan-reviewer, ScopeA1, ScopeB1" }, record));
		expect(result.stderr).toBe("");
		expect(result.exitCode).toBe(0);
	});

	it("refuses a REJECT without a user override", async () => {
		const result = run("--reviewed", await reviewed({ Verdict: "REJECT" }, "", REJECT_BLOCKERS));
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("REJECT");
	});

	it("accepts a REJECT the user overrode and prints the override", async () => {
		const reason = "Tim accepts the missing load test for this internal tool";
		const result = run("--reviewed", await reviewed({ Verdict: "REJECT", Override: reason }, "", REJECT_BLOCKERS));
		expect(result.exitCode).toBe(0);
		expect(result.stdout).toContain(reason);
	});

	const OVERRIDDEN = { Verdict: "REJECT", Override: "Tim accepts the missing load test for this internal tool" };
	for (const [name, fields, extra, blockers] of [
		["no Blockers section", {}, "", null],
		["two Blockers sections", {}, "\n## Blockers\n\nnone\n", "none"],
		["the template placeholder as Blockers", {}, "", "<the reviewer's blockers verbatim, or none>"],
		["an overridden REJECT whose Blockers are none", OVERRIDDEN, "", "none"],
		["an overridden REJECT with an empty Blockers section", OVERRIDDEN, "", ""],
	] as const) {
		it(`refuses ${name}`, async () => {
			const result = run("--reviewed", await reviewed(fields, extra, blockers));
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("review.md Blockers:");
		});
	}

	for (const [name, change] of [
		["proposal.md", (root: string) => edit(path.join(root, "proposal.md"), "single-record update", "batch update")],
		["a spec", (root: string) => edit(path.join(root, "specs", "feature", "spec.md"), "one record", "two records")],
		["design.md", (root: string) => edit(path.join(root, "design.md"), "one row", "two rows")],
		["gate.md", (root: string) => edit(path.join(root, "gate.md"), "overwrites a record", "overwrites every record")],
		[".openspec.yaml", (root: string) => edit(path.join(root, ".openspec.yaml"), "2026-10-22", "2026-10-23")],
		["a task's text", (root: string) => edit(path.join(root, "tasks.md"), "Document the update", "Document the batch")],
		["an added spec", (root: string) => Bun.write(path.join(root, "specs", "export", "spec.md"), SPEC)],
		["a deleted design.md", (root: string) => fs.rm(path.join(root, "design.md"))],
	] as const) {
		it(`refuses a review made stale by a change to ${name}`, async () => {
			const root = await reviewed();
			await change(root);
			expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
			const result = run("--reviewed", root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("stale");
		});
	}

	const RISKY = "risky (it changes the review mechanism)";
	const TWO_REVIEWERS = { Reviewer: "plan-reviewer, ScopeA1, ScopeB1" };

	/**
	 * A `risky` change (or `gate`) with `record` as consultation.md and a two-reviewer OKAY review. The review is bound to the
	 * digest `--digest` prints with the record in place, or, when the validator refuses the record, to the digest taken
	 * before it was written.
	 */
	async function consulted(record: string | null, gate: { cls: string; depth: string | null } = { cls: "none", depth: RISKY }) {
		const root = await atDepth(gate.cls, gate.depth, TWO_REVIEWERS);
		if (record === null) return root;
		await Bun.write(path.join(root, "consultation.md"), record);
		const withRecord = run("--digest", root);
		if (withRecord.exitCode === 0) {
			const review = path.join(root, "review.md");
			const text = await Bun.file(review).text();
			await Bun.write(review, text.replace(/(Reviewed digest\*\*: )[0-9a-f]{64}/, `$1${withRecord.stdout.trim()}`));
		}
		return root;
	}

	describe("presence", () => {
		for (const [name, gate] of [
			["a class auth-secrets-pii gate without Depth", { cls: "auth-secrets-pii", depth: null }],
			["Depth risky", { cls: "none", depth: RISKY }],
		] as const) {
			it(`refuses ${name} without consultation.md`, async () => {
				const result = run("--reviewed", await consulted(null, gate));
				expect(result.exitCode).toBe(1);
				expect(result.stderr).toContain("consultation.md");
			});
		}
		for (const [name, gate] of [
			["risky", { cls: "none", depth: RISKY }],
			["standard", { cls: "none", depth: "standard (one module)" }],
		] as const) {
			it(`refuses a pending record at ${name}`, async () => {
				const result = run("--reviewed", await consulted(await consultation(PENDING), gate));
				expect(result.exitCode).toBe(1);
				expect(result.stderr).toContain("consultation.md");
			});
		}
		for (const [name, values] of [
			["consulted", CONSULTED],
			["skipped", SKIPPED],
		] as const) {
			it(`accepts a ${name} record at risky`, async () => {
				const result = run("--reviewed", await consulted(await consultation(values)));
				expect(result.stderr).toBe("");
				expect(result.exitCode).toBe(0);
			});
		}
	});

	describe("digest", () => {
		it("keeps the review current when a skip is recorded and when the record is edited", async () => {
			const root = await consulted(null);
			const before = digest(root);
			await Bun.write(path.join(root, "consultation.md"), await consultation(SKIPPED));
			expect(digest(root)).toBe(before);
			expect(run("--reviewed", root).exitCode).toBe(0);
			await edit(path.join(root, "consultation.md"), "already in apply", "already merged");
			expect(digest(root)).toBe(before);
			const result = run("--reviewed", root);
			expect(result.stderr).toBe("");
			expect(result.exitCode).toBe(0);
		});
		it("refuses a review made stale by a design.md edit while a record is present", async () => {
			const root = await consulted(await consultation(CONSULTED));
			await edit(path.join(root, "design.md"), "one row", "two rows");
			const result = run("--reviewed", root);
			expect(result.exitCode).toBe(1);
			expect(result.stderr).toContain("stale");
		});
	});

	describe("form", () => {
		const withReport = (report: Record<string, unknown>, extra: Record_ = {}): Record_ => ({ ...CONSULTED, Report: reportSection(report), ...extra });
		const findings = (...items: unknown[]) => ({ findings: items });
		const rows: [string, Record_ | (() => Promise<string>), string][] = [
			["a subsection without its Disposition bullet", { ...CONSULTED, Findings: DISPOSITIONS.replace("- **Disposition**: adopted: design.md locks the row", "") }, "consultation.md Findings"],
			["a disposition that is neither adopted nor rejected", { ...CONSULTED, Findings: DISPOSITIONS.replace("adopted:", "deferred:") }, "consultation.md Findings"],
			["a report finding without its subsection", { ...CONSULTED, Findings: DISPOSITIONS.slice(0, DISPOSITIONS.indexOf("\n\n### F2")) }, "consultation.md Findings"],
			["subsections in another order than the report", { ...CONSULTED, Findings: `${DISPOSITIONS.slice(DISPOSITIONS.indexOf("### F2"))}\n\n${DISPOSITIONS.slice(0, DISPOSITIONS.indexOf("\n\n### F2"))}` }, "consultation.md Findings"],
			["a report line that is not JSON", { ...CONSULTED, Report: "```json\n{bottom_line: KEEP}\n```" }, "consultation.md Report"],
			["a Bottom line other than the report's verdict", { ...CONSULTED, "Bottom line": "KEEP APPROACH" }, "consultation.md Bottom line"],
			["a record without ## Report", async () => (await consultation(CONSULTED)).replace("## Report\n", ""), "consultation.md Report"],
			["a consulted record whose Models holds a dispatched entry", { ...CONSULTED, Models: `${ATTEMPT} anthropic/claude-fable-5-2; ArchConsult012345672 dispatched` }, "consultation.md Models"],
			["a pending record with Models none", { ...PENDING, Models: "none" }, "consultation.md Models"],
			...HEADER_FIELDS.map((field): [string, () => Promise<string>, string] => [
				`${field} twice`,
				async () => (await consultation(CONSULTED)).replace("\n\n## Report", `\n- **${field}**: ${CONSULTED[field]}\n\n## Report`),
				`consultation.md ${field}`,
			]),
			...["Report", "Findings"].map((section): [string, () => Promise<string>, string] => [
				`## ${section} twice`,
				async () => `${await consultation(CONSULTED)}\n## ${section}\n\nnone\n`,
				`consultation.md ${section}`,
			]),
			["two report findings with the same id", withReport(REPORT(findings(FINDING("F1"), FINDING("F1"))), { Findings: DISPOSITIONS.replace("### F2", "### F1") }), "consultation.md Report: report.findings[1].id: duplicate id F1"],
			["a report line that is a JSON array", { ...CONSULTED, Report: reportSection([REPORT()]) }, "consultation.md Report: report: expected an object"],
			["a report without bottom_line.verdict", withReport(REPORT({ bottom_line: { reason: "fine" } })), "consultation.md Report: report.bottom_line.verdict: expected a string"],
			["findings that are an object", withReport(REPORT({ findings: { F1: FINDING("F1") } }), { Findings: "none" }), "consultation.md Report: report.findings: expected an array"],
			["a finding with an empty id", withReport(REPORT(findings(FINDING(""), FINDING("F2"))), { Findings: DISPOSITIONS.replace("### F1", "### ") }), "consultation.md Report: report.findings[0].id"],
			["Status drafted", { ...CONSULTED, Status: "drafted" }, "consultation.md Status"],
			["a skipped record with Skip reason none", { ...SKIPPED, "Skip reason": "none" }, "consultation.md Skip reason"],
			["Consultant oracle, X1", { ...CONSULTED, Consultant: "oracle, X1" }, "consultation.md Consultant"],
			["a 39-hex consulted commit", { ...CONSULTED, "Consulted commit": COMMIT.slice(1) }, "consultation.md Consulted commit"],
			["the shipped template copied unfilled", async () => Bun.file(CONSULTATION_TEMPLATE).text(), "consultation.md Status"],
		];
		for (const [name, record, field] of rows) {
			it(`refuses ${name} in the plain run and under --reviewed, naming ${field}`, async () => {
				const root = await consulted(typeof record === "function" ? await record() : await consultation(record));
				for (const result of [run(root), run("--reviewed", root)]) {
					expect(result.exitCode).toBe(1);
					expect(result.stderr).toContain(field);
				}
			});
		}

		it("accepts a consulted record without findings", async () => {
			const root = await consulted(await consultation(NO_FINDINGS));
			expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
			expect(run("--reviewed", root).exitCode).toBe(0);
		});
		it("accepts a record whose report defects only the report check refuses", async () => {
			for (const report of [
				REPORT(findings(FINDING("F1", { trigger: undefined }), FINDING("F2"))),
				REPORT({ recommended_approach: undefined }),
				REPORT(findings(FINDING("F1", { category: "style" }), FINDING("F2"))),
				REPORT(findings(FINDING("F1", { confidence: 0.9 }), FINDING("F2"))),
			]) {
				const root = await consulted(await consultation(withReport(report)));
				expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
				expect(run("--reviewed", root).exitCode).toBe(0);
			}
		});
		it("accepts a pending record in the plain run", async () => {
			expect(run(await consulted(await consultation(PENDING)))).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
		});
		it("keeps text that looks like a slot verbatim", async () => {
			const skipped = await consulted(await consultation({ ...SKIPPED, "Skip reason": "This only changes the TODO scanner; skip the consultation" }));
			expect(run(skipped)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
			const report = REPORT(
				findings(
					FINDING("F1", { correction: "```sh\nomp review --original-reply <file>\n```\nthen re-run the round" }),
					FINDING("F2"),
				),
			);
			report.recommended_approach = "## Approach\n\nKeep it.\n\n```ts\nconst x = 1;\n```";
			const verbatim = await consulted(await consultation(withReport(report)));
			expect(run(verbatim)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
			expect(run("--reviewed", verbatim).exitCode).toBe(0);
		});
	});

	type Turn = { model?: string; yield?: { id: string; type?: unknown; data?: unknown; result?: "accepted" | "refused" | "none" } };
	/** A session file of one attempt: the brief naming `changeDir`, then one assistant turn per entry with its tool result. */
	async function attempt(root: string, changeDir: string, turns: Turn[]): Promise<string> {
		const lines: unknown[] = [
			{ type: "session", version: 3, id: "attempt", timestamp: "2026-11-12T00:00:00.000Z", cwd: root },
			{
				type: "message",
				message: {
					role: "user",
					content: [{ type: "text", text: `Complete assignment thoroughly:\n\nRepository root: ${root}\nChange directory: ${changeDir}\n\nReview this proposed change.` }],
				},
			},
		];
		for (const [index, turn] of turns.entries()) {
			const [provider, ...model] = (turn.model ?? "anthropic/claude-fable-5-2").split("/");
			const call = turn.yield
				? { type: "toolCall", id: turn.yield.id, name: "yield", arguments: { type: turn.yield.type ?? "result", data: turn.yield.data ?? null, error: null } }
				: { type: "toolCall", id: `read${index}`, name: "read", arguments: { path: "design.md" } };
			lines.push({ type: "message", message: { role: "assistant", provider, model: model.join("/"), content: [call] } });
			const result = turn.yield?.result ?? "accepted";
			if (result !== "none")
				lines.push({ type: "message", message: { role: "toolResult", toolCallId: call.id, toolName: call.name, isError: result === "refused", content: [{ type: "text", text: "ok" }] } });
		}
		const file = path.join(root, "attempt.jsonl");
		await Bun.write(file, `${lines.map(line => JSON.stringify(line)).join("\n")}\n`);
		return file;
	}

	describe("report check", () => {
		const ACCEPTED = REPORT({ findings: [FINDING("F1", { counterevidence: "" })] });

		it("prints the report of an accepted terminal yield, and a record holding it passes", async () => {
			const root = await changeFixture();
			const file = await attempt(root, root, [{}, { yield: { id: "y1", data: ACCEPTED } }]);
			const result = run("--consultation-report", file, root);
			expect(result.stderr).toBe("");
			expect(result.exitCode).toBe(0);
			expect(result.stdout).toBe(`${JSON.stringify(ACCEPTED)}\n`);
			const record = await consultation({ ...CONSULTED, Report: `\`\`\`json\n${result.stdout.trim()}\n\`\`\``, Findings: DISPOSITIONS.slice(0, DISPOSITIONS.indexOf("\n\n### F2")) });
			await Bun.write(path.join(root, "consultation.md"), record);
			expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
		});
		it("prints the decoded report when the final yield's data is a JSON-encoded string, as the runtime delivers it", async () => {
			const root = await changeFixture();
			const file = await attempt(root, root, [{ yield: { id: "y1", data: JSON.stringify(ACCEPTED) } }]);
			expect(run("--consultation-report", file, root)).toEqual({ exitCode: 0, stdout: `${JSON.stringify(ACCEPTED)}\n`, stderr: "" });
		});
		for (const route of ["router/cc/claude-fable-5-2", "anthropic/claude-fable-5-2"]) {
			it(`counts an attempt whose every turn ran on the pinned model through ${route}`, async () => {
				const root = await changeFixture();
				const file = await attempt(root, root, [{ model: route }, { model: route, yield: { id: "y1", data: ACCEPTED } }]);
				expect(run("--consultation-report", file, root)).toEqual({ exitCode: 0, stdout: `${JSON.stringify(ACCEPTED)}\n`, stderr: "" });
			});
		}
		for (const [name, turns, other, reason] of [
			["a brief naming another change directory", [{ yield: { id: "y1", data: ACCEPTED } }], true, "change directory"],
			["one turn on another model among pinned turns", [{}, { model: "anthropic/claude-opus-5-5" }, { yield: { id: "y1", data: ACCEPTED } }], false, "assistant turn 2 ran on anthropic/claude-opus-5-5"],
			["every turn on another model through a direct provider", [{ model: "openai-codex/gpt-6.1-sol" }, { model: "openai-codex/gpt-6.1-sol", yield: { id: "y1", data: ACCEPTED } }], false, "ran on openai-codex/gpt-6.1-sol"],
			["a refused final yield after an accepted one", [{ yield: { id: "y1", data: ACCEPTED } }, { yield: { id: "y2", data: ACCEPTED, result: "refused" } }], false, "refused"],
			["a final yield without a tool result", [{ yield: { id: "y1", data: ACCEPTED, result: "none" } }], false, "no tool result"],
			["a final yield carrying section labels", [{ yield: { id: "y1", type: ["findings"], data: ACCEPTED } }], false, "incremental section"],
			["a data-less terminal yield", [{ yield: { id: "y1" } }], false, "no data"],
			["a data string that is not JSON", [{ yield: { id: "y1", data: "{bottom_line: KEEP}" } }], false, "not JSON"],
			["a data string encoding null", [{ yield: { id: "y1", data: "null" } }], false, "no data"],
			["two findings with the same id", [{ yield: { id: "y1", data: REPORT({ findings: [FINDING("F1"), FINDING("F1")] }) } }], false, "duplicate"],
			["a finding without trigger", [{ yield: { id: "y1", data: REPORT({ findings: [FINDING("F1", { trigger: undefined })] }) } }], false, "report.findings[0].trigger: missing"],
			["a report without recommended_approach", [{ yield: { id: "y1", data: REPORT({ recommended_approach: undefined }) } }], false, "report.recommended_approach: missing"],
			["a category outside its enum", [{ yield: { id: "y1", data: REPORT({ findings: [FINDING("F1", { category: "style" })] }) } }], false, "report.findings[0].category"],
			["a verdict outside its enum", [{ yield: { id: "y1", data: REPORT({ bottom_line: { verdict: "APPROVE", reason: "fine" } }) } }], false, "report.bottom_line.verdict"],
			["a confidence that is a number", [{ yield: { id: "y1", data: REPORT({ findings: [FINDING("F1", { confidence: 0.9 })] }) } }], false, "report.findings[0].confidence: expected a string"],
		] as const) {
			it(`refuses ${name}`, async () => {
				const root = await changeFixture();
				const file = await attempt(root, other ? `${root}-other` : root, turns as unknown as Turn[]);
				const result = run("--consultation-report", file, root);
				expect(result.stdout).toBe("");
				expect(result.exitCode).toBe(1);
				expect(result.stderr).toContain(reason);
			});
		}
		it("prints a report over the described limits, and a record holding it passes", async () => {
			const root = await changeFixture();
			const ids = ["F1", "F2", "F3", "F4", "F5", "F6"];
			const over = REPORT({ findings: ids.map(id => FINDING(id)), uncertainties: ["a", "b", "c", "d"] });
			const file = await attempt(root, root, [{ yield: { id: "y1", data: over } }]);
			const result = run("--consultation-report", file, root);
			expect(result).toEqual({ exitCode: 0, stdout: `${JSON.stringify(over)}\n`, stderr: "" });
			const dispositions = ids.map(id => `### ${id}\n\n- **Disposition**: rejected: outside this change`).join("\n\n");
			await Bun.write(path.join(root, "consultation.md"), await consultation({ ...CONSULTED, Report: `\`\`\`json\n${result.stdout.trim()}\n\`\`\``, Findings: dispositions }));
			expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
		});
	});

	/** A copy of the scripts, the template and the agent definition in the deployed layout, for source changes. */
	async function skillCopy(): Promise<{ script: string; template: string; definition: string }> {
		const home = await fs.mkdtemp(path.join(os.tmpdir(), "consultation-skill-"));
		roots.push(home);
		const scripts = path.join(home, "skills", "review-work", "scripts");
		for (const name of ["validate-openspec-change.mjs", "folder-plan.mjs", "plan-contract.mjs", "model-name.mjs", "reviewer-pin.mjs", "trailer.mjs"])
			await fs.cp(path.join(import.meta.dir, name), path.join(scripts, name));
		const template = path.join(home, "skills", "review-work", "openspec", "schemas", "omp-gated", "templates", "consultation.md");
		await fs.cp(CONSULTATION_TEMPLATE, template);
		const definition = path.join(home, "agents", "architecture-oracle.md");
		await fs.cp(ORACLE_DEFINITION, definition);
		return { script: path.join(scripts, "validate-openspec-change.mjs"), template, definition };
	}
	const runCopy = (script: string, ...args: string[]) => exec(script, noOverride, args);
	/** Rewrites the copied definition's `output` JSON, its last frontmatter key. */
	async function changeSchema(definition: string, change: (schema: Record<string, any>) => void): Promise<void> {
		const [, front, ...body] = (await Bun.file(definition).text()).split(/^---$/m);
		const at = front.indexOf("\noutput:") + "\noutput:".length;
		const schema = JSON.parse(front.slice(at));
		change(schema);
		await Bun.write(definition, `---${front.slice(0, at)} ${JSON.stringify(schema)}\n---${body.join("---")}`);
	}

	describe("contract sources", () => {
		it("reads the slot texts from the shipped template", async () => {
			const copy = await skillCopy();
			const oldSlot = "<none, or the user's reason in their words>";
			const newSlot = "<none, or the user's reason, verbatim>";
			await edit(copy.template, oldSlot, newSlot);
			const stale = await consulted(await consultation({ ...SKIPPED, "Skip reason": newSlot }, copy.template));
			const refused = runCopy(copy.script, stale);
			expect(refused.exitCode).toBe(1);
			expect(refused.stderr).toContain("consultation.md Skip reason");
			const verbatim = await consulted(await consultation({ ...SKIPPED, "Skip reason": oldSlot }, copy.template));
			expect(runCopy(copy.script, verbatim)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
		});
		for (const [name, change, reason] of [
			[
				"gains a required report field",
				(definition: string) =>
					changeSchema(definition, schema => {
						schema.properties.risk_summary = { type: "string" };
					}),
				"report.risk_summary: missing",
			],
			["is missing", (definition: string) => fs.rm(definition), "agents/architecture-oracle.md"],
		] as const) {
			it(`keeps stored records valid when the agent definition ${name}, while the report check refuses`, async () => {
				const copy = await skillCopy();
				await change(copy.definition);
				for (const record of [CONSULTED, SKIPPED]) {
					const root = await consulted(await consultation(record));
					expect(runCopy(copy.script, root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
					expect(runCopy(copy.script, "--reviewed", root).exitCode).toBe(0);
				}
				const root = await consulted(await consultation(CONSULTED));
				const refused = runCopy(copy.script, "--consultation-report", await attempt(root, root, [{ yield: { id: "y1", data: REPORT() } }]), root);
				expect(refused.exitCode).toBe(1);
				expect(refused.stderr).toContain(reason);
			});
		}
		it("refuses a JTD form outside the supported subset in the report check only, naming it", async () => {
			const copy = await skillCopy();
			await changeSchema(copy.definition, schema => {
				schema.optionalProperties = { note: { type: "string" } };
			});
			const root = await consulted(await consultation(CONSULTED));
			expect(runCopy(copy.script, root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
			const refused = runCopy(copy.script, "--consultation-report", await attempt(root, root, [{ yield: { id: "y1", data: REPORT() } }]), root);
			expect(refused.exitCode).toBe(1);
			expect(refused.stderr).toContain("unsupported JTD form optionalProperties");
		});
	});

	describe("consultation pin", () => {
		const ACCEPTED = REPORT({ findings: [FINDING("F1", { counterevidence: "" })] });
		/** `--consultation-report` of an attempt whose every turn ran on `model`, under a fake `omp` serving `config`. */
		async function report(config: OmpConfig, model: string) {
			const root = await changeFixture();
			const file = await attempt(root, root, [{ model }, { model, yield: { id: "y1", data: ACCEPTED } }]);
			const home = await fs.mkdtemp(path.join(os.tmpdir(), "consultation-omp-"));
			roots.push(home);
			return exec(SCRIPT, ompFirst(await fakeOmp(home, config)), ["--consultation-report", file, root]);
		}

		it("consultation-report accepts the override's model", async () => {
			const config = { overrides: { "architecture-oracle": "openai-codex/gpt-6.1-sol:high" } };
			expect(await report(config, "openai-codex/gpt-6.1-sol")).toEqual({ exitCode: 0, stdout: `${JSON.stringify(ACCEPTED)}\n`, stderr: "" });
		});
		it("consultation-report accepts a role-resolved pin and refuses the definition's model under that override", async () => {
			const config = { overrides: { "architecture-oracle": "@consult" }, roles: { consult: "router/cc/claude-opus-5-5:high" } };
			expect(await report(config, "anthropic/claude-opus-5-5")).toEqual({ exitCode: 0, stdout: `${JSON.stringify(ACCEPTED)}\n`, stderr: "" });
			const refused = await report(config, "anthropic/claude-fable-5-2");
			expect(refused.exitCode).toBe(1);
			expect(refused.stdout).toBe("");
			expect(refused.stderr).toContain("ran on anthropic/claude-fable-5-2, expected router/cc/claude-opus-5-5:high");
		});
		it("consultation-report names the missing override when the pin does not resolve", async () => {
			const copy = await skillCopy();
			await edit(copy.definition, (await Bun.file(copy.definition).text()).match(/^model:.*\n/m)?.[0] ?? "model:", "");
			const root = await changeFixture();
			const refused = runCopy(copy.script, "--consultation-report", await attempt(root, root, [{ yield: { id: "y1", data: ACCEPTED } }]), root);
			expect(refused.exitCode).toBe(1);
			expect(refused.stderr).toContain("task.agentModelOverrides.architecture-oracle");
		});
		it("consultation-report exits 1 when omp is not on PATH", async () => {
			const root = await changeFixture();
			const file = await attempt(root, root, [{ yield: { id: "y1", data: ACCEPTED } }]);
			const empty = path.join(root, "no-omp");
			await fs.mkdir(empty);
			const refused = exec(SCRIPT, empty, ["--consultation-report", file, root]);
			expect(refused.exitCode).toBe(1);
			expect(refused.stdout).toBe("");
			expect(refused.stderr).toContain("omp is not on PATH");
		});
	});
});

describe("validate-openspec-change design.md verification plan", () => {
	const scenarioBlock = (name: string) =>
		`#### Scenario: ${name}\n- **WHEN** ${name.toLowerCase()} is attempted\n- **THEN** the outcome is recorded\n\n`;
	const requirement = (name: string, scenarios: string[]) =>
		`### Requirement: ${name}\nThe system SHALL handle ${name.toLowerCase()}.\n\n${scenarios.map(scenarioBlock).join("")}#### Scenario: Negative control\n- **WHEN** the input is invalid\n- **THEN** the operation MUST fail\n\n`;
	const spec = (section: string, ...requirements: string[]) => `# Spec Delta\n\n## ${section} Requirements\n\n${requirements.join("")}`;
	const gate = (mandatory: string, depth?: string) =>
		`# Gate\n\n- **Mandatory class**: ${mandatory}\n${depth === undefined ? "" : `- **Depth**: ${depth}\n`}- **Risk tier**: product\n- **Author's risk assessment**: a wrong update overwrites a record, so the update path is covered by requirements\n- **Whole-diff review**: not needed (one module)\n- **Accepted residual risks**: none (all specified paths are covered)\n- **Out of scope for blocking**: none (the change is self-contained)\n`;
	const entry = (kind: string, id: string, fields: string[]) => `- ${kind}: ${id}\n${fields.map(field => `  - ${field}\n`).join("")}`;
	const unit = (id: string, proof = "`test/update.test.ts` safe update, RED output at `red/update.txt`") =>
		entry("Requirement", id, ["Level: unit", `Proof: ${proof}`]);
	const plan = (...entries: string[]) => `## Verification plan\n\n${entries.join("")}`;
	const VALID = plan(unit("feature / Safe update"));
	const EXPENSIVE = "- Expensive runs: the device run happens once per merge and stops at its first failing step; a harness failure is classified apart from a product failure\n";

	type PlanChange = { version?: number | null; design?: string | null; gate?: string; specs?: Record<string, string> };

	/** A change folder at ROOT/openspec/changes/demo beside ROOT/openspec/schemas/omp-gated/schema.yaml of `version` (none when null). */
	async function planChange({ version = 2, design = null, gate: gateText, specs }: PlanChange = {}): Promise<string> {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), "openspec-plan-"));
		roots.push(root);
		const change = await fixture(path.join(root, "openspec", "changes", "demo"));
		if (version !== null)
			await Bun.write(
				path.join(root, "openspec", "schemas", "omp-gated", "schema.yaml"),
				`name: omp-gated\nversion: ${version}\ndescription: fixture schema\n`,
			);
		if (design !== null) await Bun.write(path.join(change, "design.md"), `# Design\n\n## Context\n\nUpdate one row in a transaction.\n\n${design}`);
		if (gateText !== undefined) await Bun.write(path.join(change, "gate.md"), gateText);
		if (specs !== undefined) {
			await fs.rm(path.join(change, "specs"), { recursive: true });
			for (const [capability, text] of Object.entries(specs)) await Bun.write(path.join(change, "specs", capability, "spec.md"), text);
		}
		return change;
	}

	function refused(change: string, ...diagnostics: string[]): void {
		const result = run(change);
		expect(result.exitCode).toBe(1);
		expect(result.stdout).toBe("");
		for (const diagnostic of diagnostics) expect(result.stderr).toContain(diagnostic);
	}

	function accepted(change: string): void {
		expect(run(change)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	}

	const TWO_REQUIREMENTS = { feature: spec("ADDED", requirement("Safe update", ["Successful update"]), requirement("Audit trail", ["Audit entry written"])) };
	const EQUAL_NAMES = {
		feature: spec("ADDED", requirement("Safe update", ["Successful update"])),
		billing: spec("ADDED", requirement("Safe update", ["Successful update"])),
	};
	const RACE = {
		feature: spec("MODIFIED", requirement("Safe update", ["Discard racing a create", "Unbounded settlement", "Successful update"])),
	};

	// Refusals: each is seen failing on the unchanged validator, which never reads design.md.
	it("verification plan: missing section", async () => {
		refused(await planChange({ design: "## Decisions\n\nUpdate in place.\n" }), "design.md Verification plan: schema version 2 requires a ## Verification plan section");
	});
	it("verification plan: requirement unnamed", async () => {
		refused(await planChange({ design: VALID, specs: TWO_REQUIREMENTS }), "requirement feature / Audit trail has no Requirement: entry");
	});
	it("verification plan: entry without proof", async () => {
		refused(await planChange({ design: plan(entry("Requirement", "feature / Safe update", ["Level: unit"])) }), "Requirement: feature / Safe update: Proof missing");
	});
	it("verification plan: invalid level", async () => {
		refused(
			await planChange({ design: plan(entry("Requirement", "feature / Safe update", ["Level: e2e", "Proof: `test/update.test.ts`"])) }),
			"Requirement: feature / Safe update: Level must be unit, integration or real-surface, got e2e",
		);
	});
	it("verification plan: real-surface without reason", async () => {
		const design = plan(entry("Requirement", "feature / Safe update", ["Level: real-surface", "Proof: F1 row `f1/update.md`"]), EXPENSIVE);
		refused(await planChange({ design }), "Requirement: feature / Safe update: a real-surface level needs a Reason");
	});
	it("verification plan: placeholder reason", async () => {
		const design = plan(entry("Requirement", "feature / Safe update", ["Level: real-surface", "Proof: F1 row `f1/update.md`", "Reason: <why a cheaper level cannot show it>"]), EXPENSIVE);
		refused(await planChange({ design }), "Requirement: feature / Safe update: a real-surface level needs a Reason");
	});
	it("verification plan: real-surface without Expensive runs", async () => {
		const design = plan(entry("Requirement", "feature / Safe update", ["Level: real-surface", "Proof: F1 row `f1/update.md`", "Reason: only the device renders the focus ring"]));
		refused(await planChange({ design }), "a real-surface entry needs an Expensive runs bullet");
	});
	it("verification plan: scenario of another requirement", async () => {
		const design = plan(
			unit("feature / Safe update"),
			unit("feature / Audit trail"),
			entry("Scenario", "feature / Safe update / Audit entry written", ["Proof: `test/audit.test.ts` audit entry"]),
		);
		refused(await planChange({ design, specs: TWO_REQUIREMENTS }), "Scenario: feature / Safe update / Audit entry written names no scenario of that requirement");
	});
	it("verification plan: concurrency-state shared entry refused", async () => {
		refused(
			await planChange({ design: VALID, gate: gate("concurrency-state"), specs: RACE }),
			"concurrency-state: scenario feature / Safe update / Discard racing a create has no Scenario: entry with a Proof",
		);
	});
	it("verification plan: No expensive level refused for risky", async () => {
		const design = plan("- No expensive level: every requirement is shown by the unit tests named in tasks.md\n");
		refused(await planChange({ design, gate: gate("none", "risky (it changes the update path)") }), "No expensive level is refused for a risky change");
	});
	it("verification plan: version 2 refuses", async () => {
		refused(await planChange(), "design.md: required under schema version 2");
	});
	it("verification plan: version 1 with a malformed section refuses", async () => {
		refused(await planChange({ version: 1, design: VALID, specs: TWO_REQUIREMENTS }), "requirement feature / Audit trail has no Requirement: entry");
	});
	it("verification plan: comment example is not an entry", async () => {
		const design = `## Verification plan\n\n<!--\n${unit("feature / Safe update")}-->\n`;
		refused(await planChange({ design }), "requirement feature / Safe update has no Requirement: entry");
	});
	it("verification plan: same names in two capabilities one entry refused", async () => {
		const design = plan(entry("Requirement", "Safe update", ["Level: unit", "Proof: `test/update.test.ts` and `test/billing.test.ts`"]));
		refused(
			await planChange({ design, specs: EQUAL_NAMES }),
			"requirement billing / Safe update has no Requirement: entry",
			"requirement feature / Safe update has no Requirement: entry",
		);
	});
	it("verification plan: duplicate entry refused", async () => {
		const design = plan(unit("feature / Safe update"), unit("feature / Safe update", "`test/other.test.ts` other update"));
		refused(await planChange({ design }), "ambiguous: duplicate entry Requirement: feature / Safe update");
	});
	it("verification plan: conflicting Level fields refused", async () => {
		const design = plan(entry("Requirement", "feature / Safe update", ["Level: unit", "Level: integration", "Proof: `test/update.test.ts`"]));
		refused(await planChange({ design }), "ambiguous: Requirement: feature / Safe update holds 2 Level fields");
	});
	it("verification plan: conflicting Proof fields refused", async () => {
		const design = plan(entry("Requirement", "feature / Safe update", ["Level: unit", "Proof: `test/update.test.ts`", "Proof: `test/other.test.ts`"]));
		refused(await planChange({ design }), "ambiguous: Requirement: feature / Safe update holds 2 Proof fields");
	});
	it("verification plan: --digest refuses version 2 without plan", async () => {
		const result = run("--digest", await planChange({ design: "## Decisions\n\nUpdate in place.\n" }));
		expect(result.exitCode).toBe(1);
		expect(result.stdout).toBe("");
		expect(result.stderr).toContain("design.md Verification plan: schema version 2 requires a ## Verification plan section");
	});
	it("verification plan: --reviewed refuses version 2 without plan", async () => {
		// The review record is valid for these bytes under version 1, so only the plan check can refuse it.
		const change = await planChange({ version: 1, design: "## Decisions\n\nUpdate in place.\n" });
		await writeReview(change);
		expect(run("--reviewed", change).exitCode).toBe(0);
		await Bun.write(path.join(change, "..", "..", "schemas", "omp-gated", "schema.yaml"), "name: omp-gated\nversion: 2\n");
		const result = run("--reviewed", change);
		expect(result.exitCode).toBe(1);
		expect(result.stderr).toContain("design.md Verification plan: schema version 2 requires a ## Verification plan section");
		expect(result.stderr).not.toContain("review.md");
	});

	async function writeReview(change: string, reviewers = "OpenSpecReview"): Promise<void> {
		const digest = run("--digest", change);
		expect(digest.exitCode).toBe(0);
		await Bun.write(
			path.join(change, "review.md"),
			`# Review\n\n- **Verdict**: OKAY\n- **Reviewed digest**: ${digest.stdout.trim()}\n- **Reviewer**: plan-reviewer, ${reviewers}\n- **Round**: 1\n- **Override**: none\n\n## Blockers\n\nnone\n`,
		);
	}

	// Acceptances: behaviour the unchanged validator already has; a baseline-pass run, never a RED claim.
	it("verification plan: complete plan accepted", async () => {
		const design = plan(
			unit("feature / Safe update"),
			entry("Scenario", "feature / Safe update / Successful update", ["Level: real-surface", "Proof: F1 row `f1/update.md`", "Reason: only the device shows the saved state after a restart"]),
			EXPENSIVE,
		);
		accepted(await planChange({ design }));
	});
	it("verification plan: No expensive level accepted for standard", async () => {
		accepted(await planChange({ design: plan("- No expensive level: every requirement is shown by the unit tests named in tasks.md\n") }));
	});
	it("verification plan: concurrency-state per-scenario entries accepted", async () => {
		const design = plan(
			unit("feature / Safe update", "`test/update.test.ts` (per scenario below)"),
			entry("Scenario", "feature / Safe update / Discard racing a create", ["Proof: `test/race.test.ts` discard racing a create, RED output at `red/race.txt`"]),
			entry("Scenario", "feature / Safe update / Unbounded settlement", ["Proof: `test/race.test.ts` unbounded settlement, RED output at `red/race.txt`"]),
			entry("Scenario", "feature / Safe update / Successful update", ["Proof: baseline-pass run on the unchanged code in `red/baseline-pass.txt`, then the GREEN run on the head"]),
			entry("Scenario", "feature / Safe update / Negative control", ["Proof: `test/update.test.ts` invalid record, RED output at `red/update.txt`"]),
		);
		accepted(await planChange({ design, gate: gate("concurrency-state"), specs: RACE }));
	});
	it("verification plan: one entry per capability accepted", async () => {
		const design = plan(unit("feature / Safe update"), unit("billing / Safe update", "`test/billing.test.ts` safe update, RED output at `red/billing.txt`"));
		accepted(await planChange({ design, specs: EQUAL_NAMES }));
	});
	it("verification plan: version 1 passes", async () => {
		accepted(await planChange({ version: 1, design: "## Decisions\n\nUpdate in place.\n" }));
	});
	it("verification plan: no schema file passes", async () => {
		accepted(await planChange({ version: null }));
	});
	for (const [label, version, design] of [
		["valid plan", 2, VALID],
		["version 1", 1, "## Decisions\n\nUpdate in place.\n"],
	] as const) {
		it(`verification plan: --digest and --reviewed ${label} control`, async () => {
			const change = await planChange({ version, design });
			await writeReview(change);
			const result = run("--reviewed", change);
			expect(result).toEqual({ exitCode: 0, stdout: "reviewed: OKAY in round 1\n", stderr: "" });
		});
	}

	// Depth risky with class none: refused under schema version 3 until the change holds a review.md.
	const DEPTH_RISKY_NONE = "Depth: risky needs a Mandatory class other than none; the class alone sets the depth";
	const riskyNone = () => planChange({ version: 3, design: VALID, gate: gate("none", "risky (it changes a gate script)") });
	it("depth: risky without a class refused before review", async () => {
		refused(await riskyNone(), DEPTH_RISKY_NONE);
	});
	it("depth: --digest refuses risky without a class before review", async () => {
		const result = run("--digest", await riskyNone());
		expect(result.exitCode).toBe(1);
		expect(result.stdout).toBe("");
		expect(result.stderr).toContain(DEPTH_RISKY_NONE);
	});
	it("depth: risky without a class kept once in review", async () => {
		const change = await riskyNone();
		await Bun.write(
			path.join(change, "review.md"),
			"# Review\n\n- **Verdict**: OKAY\n- **Reviewed digest**: 0\n- **Reviewer**: plan-reviewer, ReviewA, ReviewB\n- **Round**: 1\n- **Override**: none\n\n## Blockers\n\nnone\n",
		);
		accepted(change);
	});
	it("depth: --reviewed admits risky without a class reviewed before schema version 3", async () => {
		const change = await planChange({ version: 2, design: VALID, gate: gate("none", "risky (it changes a gate script)") });
		await Bun.write(
			path.join(change, "consultation.md"),
			"# Consultation\n\n- **Status**: skipped\n- **Consulted commit**: none\n- **Consultant**: none\n- **Models**: none\n- **Bottom line**: none\n- **Skip reason**: The change is already in apply on another branch\n- **Warnings**: none\n\n## Report\n\nnone\n\n## Findings\n\nnone\n",
		);
		await writeReview(change, "ScopeA1, ScopeB1");
		await Bun.write(
			path.join(change, "..", "..", "schemas", "omp-gated", "schema.yaml"),
			"name: omp-gated\nversion: 3\ndescription: fixture schema\n",
		);
		expect(run("--reviewed", change)).toEqual({ exitCode: 0, stdout: "reviewed: OKAY in round 1\n", stderr: "" });
	});
	it("depth: risky without a class allowed under schema version 2", async () => {
		accepted(await planChange({ version: 2, design: VALID, gate: gate("none", "risky (it changes a gate script)") }));
	});
});

describe("validate-openspec-change apply repairs", () => {
	const REVIEWED = "bun test test/update.test.ts";
	const NOW = 'bun test test/update.test.ts -t "safe update"';
	const EVIDENCE = ".omp/team-config/evidence/gate/feature/repairs/1.1.txt";
	const ENTRY = (id: string, fields: Partial<Record<"Reviewed" | "Now" | "Reason" | "Fails without the work", string>> = {}) => {
		const values = {
			Reviewed: `\`${REVIEWED}\``,
			Now: `\`${NOW}\``,
			Reason: "the reviewed command runs every test in the file, not the update test",
			"Fails without the work": `\`${EVIDENCE}\``,
			...fields,
		};
		return `## ${id}\n\n${Object.entries(values)
			.map(([label, value]) => `- ${label}: ${value}`.trimEnd())
			.join("\n")}\n`;
	};
	const REPAIRS = (...entries: string[]) => `# Repairs\n\n${entries.join("\n")}`;

	async function edit(file: string, from: string, to: string): Promise<void> {
		const text = await Bun.file(file).text();
		expect(text).toContain(from);
		await Bun.write(file, text.replace(from, to));
	}

	/** A change at `<repo>/openspec/changes/feature`, so the repository root above `openspec/` holds the evidence. */
	async function repoChange(): Promise<{ repo: string; root: string }> {
		const repo = await fs.mkdtemp(path.join(os.tmpdir(), "openspec-repair-"));
		roots.push(repo);
		const root = await fixture(path.join(repo, "openspec", "changes", "feature"));
		await Bun.write(path.join(root, "design.md"), "# Design\n\nUpdate one row in a transaction.\n");
		await Bun.write(path.join(root, ".openspec.yaml"), "schema: omp-gated\ncreated: 2026-10-22\n");
		await fs.appendFile(path.join(root, "tasks.md"), "- [ ] 1.2 Document the update. Verify: `bun run docs:check`\n");
		return { repo, root };
	}

	/** An OKAY review of the change as planned, then row 1.1's Verify repaired under `repairs`, its failing run kept and every box ticked. */
	async function repaired(repairs = REPAIRS(ENTRY("1.1"))): Promise<string> {
		const { repo, root } = await repoChange();
		const digest = run("--digest", root);
		expect(digest.exitCode).toBe(0);
		await Bun.write(
			path.join(root, "review.md"),
			`# Review\n\n- **Verdict**: OKAY\n- **Reviewed digest**: ${digest.stdout.trim()}\n- **Reviewer**: plan-reviewer, OpenSpecReview\n- **Round**: 1\n- **Override**: none\n\n## Blockers\n\nnone\n`,
		);
		await edit(path.join(root, "tasks.md"), `Verify: \`${REVIEWED}\``, `Verify: \`${NOW}\``);
		await edit(path.join(root, "tasks.md"), "- [ ] 1.1", "- [x] 1.1");
		await edit(path.join(root, "tasks.md"), "- [ ] 1.2", "- [x] 1.2");
		await Bun.write(path.join(root, "repairs.md"), repairs);
		await Bun.write(path.join(repo, EVIDENCE), "$ bun test test/update.test.ts -t \"safe update\"\n1 fail\nexit 1\n");
		return root;
	}

	it("recorded repairs keep the review bound", async () => {
		const result = run("--reviewed", await repaired());
		expect(result.stderr).toBe("");
		expect(result.exitCode).toBe(0);
		expect(result.stdout).toContain("reviewed: OKAY in round 1");
		expect(result.stdout).toContain(`repaired 1.1: \`${REVIEWED}\` -> \`${NOW}\``);
	});

	describe("repairs.md entries are refused when malformed", () => {
		const cases: [string, (root: string) => Promise<unknown>, string][] = [
			["an entry for a missing row", root => Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1"), ENTRY("1.3", { Reviewed: "`bun test`" }))), "repairs.md 1.3: tasks.md has no row 1.3"],
			["a row Verify differing from Now", root => Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1", { Now: "`bun test test/update.test.ts -t update`" }))), "repairs.md 1.1: row 1.1's Verify command is not the entry's Now"],
			["two entries for one row", root => Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1"), ENTRY("1.1"))), "repairs.md 1.1: more than one entry for the row"],
			["Reviewed equal to Now", root => Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1", { Reviewed: `\`${NOW}\`` }))), "repairs.md 1.1: Reviewed equals Now"],
			["an empty Reason", root => Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1", { Reason: "" }))), "repairs.md 1.1: Reason is empty"],
			["a missing evidence file", root => fs.rm(path.join(root, "..", "..", "..", EVIDENCE)), `repairs.md 1.1: Fails without the work names ${EVIDENCE}, which does not exist below the repository root`],
			["a Verify edit with no entry", root => edit(path.join(root, "tasks.md"), "Verify: `bun run docs:check`", "Verify: `bun run docs:lint`"), "stale"],
			["a recorded repair plus an edited row description", root => edit(path.join(root, "tasks.md"), "Implement safe update.", "Implement batch update."), "stale"],
		];
		for (const [name, damage, message] of cases) {
			it(`refuses ${name}`, async () => {
				const root = await repaired();
				await damage(root);
				const result = run("--reviewed", root);
				expect(result.exitCode).toBe(1);
				expect(result.stderr).toContain(message);
			});
		}
	});

	it("the default mode checks repairs.md", async () => {
		const root = await repaired(REPAIRS(ENTRY("1.1", { Now: "`bun test test/update.test.ts -t update`" })));
		await Bun.write(path.join(root, "check.mjs"), "process.exit(0);\n");
		const mismatch = run(root);
		expect(mismatch.exitCode).toBe(1);
		expect(mismatch.stderr).toContain("repairs.md 1.1: row 1.1's Verify command is not the entry's Now");
		await Bun.write(path.join(root, "repairs.md"), REPAIRS(ENTRY("1.1")));
		expect(run(root)).toEqual({ exitCode: 0, stdout: "passed\n", stderr: "" });
	});

	it("--digest refuses a folder with repairs.md", async () => {
		const result = run("--digest", await repaired());
		expect(result.exitCode).toBe(1);
		expect(result.stdout).toBe("");
		expect(result.stderr).toContain("repairs.md");
	});

	it("a folder without repairs.md keeps its digest", async () => {
		const { root } = await repoChange();
		expect(run("--digest", root)).toEqual({ exitCode: 0, stdout: "ab3c75f7af6710e3c5fac7d680a06f1868d6037faf71b4dd2b3af91c00c458ef\n", stderr: "" });
	});
});
