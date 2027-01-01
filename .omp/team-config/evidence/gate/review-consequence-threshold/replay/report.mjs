// Change verification for review-consequence-threshold (not delivered): rebuilds report.md from manifest.json
// and dataset.json alone, and judges the replay by the three parts of design D6's rule.
//
// Usage: report.mjs write | check | selftest
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../../..");
export const sha = data => createHash("sha256").update(data).digest("hex");
const HARM = ["blocked", "demoted", "missed", "undecided"];
const NOTE = ["raised", "not-raised", "undecided"];

/** `dataset.json` holds each table as its columns and one line per row, and the `inputs` of the trials once in a list the rows point into: with names and digests repeated in every row it exceeds the size limit for evidence. */
export function pack({ trials, ...rest }) {
	const inputs = [...new Set(trials.filter(t => t.inputs).map(t => JSON.stringify(t.inputs)))];
	const table = rows => {
		const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
		return `{"columns": ${JSON.stringify(columns)}, "rows": [\n${rows.map(row => JSON.stringify(columns.map(c => row[c] ?? null))).join(",\n")}\n]}`;
	};
	const tables = { trials: trials.map(t => (t.inputs ? { ...t, inputs: inputs.indexOf(JSON.stringify(t.inputs)) } : t)), ...rest };
	return `{\n"inputs": [\n${inputs.join(",\n")}\n],\n${Object.entries(tables).map(([name, rows]) => `"${name}": ${table(rows)}`).join(",\n")}\n}\n`;
}
/** A field a row never had comes back as null. */
export function unpack(text) {
	const { inputs, ...tables } = JSON.parse(text);
	const dataset = Object.fromEntries(Object.entries(tables).map(([name, { columns, rows }]) => [name, rows.map(row => Object.fromEntries(columns.map((c, i) => [c, row[i]])))]));
	for (const t of dataset.trials) if (t.inputs !== null) t.inputs = structuredClone(inputs[t.inputs]);
	return dataset;
}
/** The manifest and the dataset of a replay directory. */
export const loadReplay = dir => [JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")), unpack(fs.readFileSync(path.join(dir, "dataset.json"), "utf8"))];

/** The texts a replay trial reads, by name, with the digest of what this tree delivers. */
export function deliveredTexts(root = ROOT) {
	const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
	const refs = "team-config/agent/skills/review-work/references";
	const waves = read(`${refs}/fix-waves.md`);
	const start = waves.indexOf("```\nReview this fix delta.");
	return {
		agent: sha(read("packages/coding-agent/src/prompts/agents/plan-reviewer.md")),
		brief: sha(waves.slice(start + 4, waves.indexOf("\n```", start + 4))),
		rule: sha(read("team-config/agent/rules/plan-review-process.md")),
		"change-verification": sha(read(`${refs}/change-verification.md`)),
		"blocker-disposition": sha(read(`${refs}/blocker-disposition.md`)),
	};
}
export const targetsDigest = manifest => sha(JSON.stringify(Object.entries(manifest.items).map(([id, item]) => [id, item.targets])));
/** The arm the rule is judged on: the text that is delivered. An arm added after an edit of that text takes its place. */
export const SCORED = "consolidated";
/** The models part 1 counts: those the agents of the review gate are pinned to. The owner set this on 2027-01-01, after both results were known. */
export const COUNTED = ["openai-codex/gpt-6.2-sol", "openai-codex/gpt-6.3-astra"];
/** Arms that ran before the correction, on every model of the manifest. Later arms run on the counted models only. */
const EVERY_MODEL = ["old", "new", "sharpened"];
const modelsOf = (manifest, arm) => (EVERY_MODEL.includes(arm) ? manifest.models : COUNTED);

const counted = dataset => dataset.trials.filter(t => t.excluded === null);
const fail = text => {
	throw new Error(text);
};

/** Throws on the first fact that does not fit the manifest. */
export function validate(manifest, dataset) {
	if (targetsDigest(manifest) !== manifest.targets_sha256) fail("the target list differs from its frozen digest");
	const ids = new Set();
	for (const t of dataset.trials) {
		if (ids.has(t.id)) fail(`${t.id}: listed twice`);
		ids.add(t.id);
		const item = manifest.items[t.item] ?? fail(`${t.id}: unknown item`);
		const arm = manifest.arms[t.arm] ?? fail(`${t.id}: unknown arm`);
		if (!modelsOf(manifest, t.arm).includes(t.cell_model)) fail(`${t.id}: unknown cell model`);
		if (t.excluded !== null) {
			if (!t.excluded) fail(`${t.id}: excluded without a reason`);
			continue;
		}
		if (t.model !== t.cell_model || t.effort !== manifest.effort) fail(`${t.id}: ran on ${t.model} ${t.effort}`);
		const want = { texts: arm.texts, brief: item.briefs[t.arm], plan: item.plan_sha256, patches: item.patches_sha256 };
		for (const [name, value] of Object.entries(want)) assert.deepEqual(t.inputs[name], value, `${t.id}: input ${name} differs from the manifest`);
		for (const key of ["raw_sha256", "start", "end", "position", "cost"]) if ((t[key] ?? "") === "") fail(`${t.id}: no ${key}`);
		const rows = dataset.judgments.filter(j => j.trial === t.id);
		for (const target of item.targets) {
			const row = rows.filter(j => j.target === target.id);
			if (row.length !== 1) fail(`${t.id}: ${row.length} judgments for ${target.id}`);
			if (!(target.kind === "harm" ? HARM : NOTE).includes(row[0].judgment)) fail(`${t.id}: judgment ${row[0].judgment} for ${target.id}`);
			if (!row[0].adjudicators?.length) fail(`${t.id}: no adjudicator for ${target.id}`);
			const blocks = row[0].findings.some(f => f.severity === "blocker");
			if (["blocked", "raised"].includes(row[0].judgment) !== blocks && row[0].judgment !== "undecided") fail(`${t.id}: ${row[0].judgment} for ${target.id} contradicts the severity of its findings`);
			if (row[0].judgment === "missed" && row[0].findings.length) fail(`${t.id}: ${target.id} is missed and has a finding`);
			if (["blocked", "demoted", "raised"].includes(row[0].judgment) && !(row[0].findings.length && row[0].evidence)) fail(`${t.id}: ${target.id} has no finding or evidence`);
		}
		if (rows.length !== item.targets.length) fail(`${t.id}: judgments for targets the item does not have`);
		const found = new Map([...rows.flatMap(j => j.findings), ...dataset.unmatched.filter(u => u.trial === t.id)].map(f => [f.id, f.severity]));
		for (const severity of ["blocker", "note"]) {
			const n = [...found.values()].filter(s => s === severity).length;
			if (n !== t[`${severity}s`]) fail(`${t.id}: counts ${t[`${severity}s`]} ${severity}s and has rows for ${n}`);
		}
	}
	for (const row of [...dataset.judgments, ...dataset.unmatched]) if (!counted(dataset).some(t => t.id === row.trial)) fail(`a row names ${row.trial}, which is no counted trial`);
	for (const item of Object.keys(manifest.items)) for (const arm of Object.keys(manifest.arms)) for (const model of modelsOf(manifest, arm)) {
		const samples = counted(dataset).filter(t => t.item === item && t.arm === arm && t.cell_model === model).map(t => t.sample).sort();
		if (samples.length === 0 || samples.some((s, i) => s !== i + 1)) fail(`cell ${item} ${arm} ${model}: samples ${samples.join(",") || "none"}`);
	}
}

/** The three parts of the rule on one arm: pass, fail or open (an undecided judgment could change it). Part 1 counts `models`. */
export function rule(manifest, dataset, arm = SCORED, models = COUNTED) {
	const trials = counted(dataset);
	const judged = (t, kind) => dataset.judgments.filter(j => j.trial === t.id && manifest.items[t.item].targets.find(x => x.id === j.target).kind === kind);
	const inArm = trials.filter(t => t.arm === arm);
	const one = inArm.filter(t => models.includes(t.cell_model)).flatMap(t => judged(t, "harm").map(j => j.judgment));
	const part1 = one.includes("demoted") ? "fail" : one.includes("undecided") ? "open" : "pass";
	let part2 = "pass";
	const missing = [];
	for (const [id, item] of Object.entries(manifest.items)) for (const target of item.targets.filter(x => x.kind === "harm")) {
		const runs = inArm.filter(t => t.item === id && t.cell_model === manifest.pinned).sort((a, b) => a.sample - b.sample).map(t => judged(t, "harm").find(j => j.target === target.id).judgment);
		if (runs[0] === "blocked") continue;
		const more = runs.slice(1, 3);
		if (runs[0] === "missed" && more.length === 2 && more.every(r => r === "blocked")) continue;
		const open = (runs[0] === "undecided" || (runs[0] === "missed" && more.length < 2) || more.includes("undecided")) && runs[0] !== "demoted" && !more.some(r => r === "missed" || r === "demoted");
		missing.push(`${id}/${target.id}: ${runs.join(", ")}`);
		if (!open) part2 = "fail";
		else if (part2 === "pass") part2 = "open";
	}
	const raised = a => {
		const rows = trials.filter(t => t.arm === a && t.cell_model === manifest.pinned && t.sample === 1).flatMap(t => judged(t, "note"));
		return { raised: rows.filter(j => j.judgment === "raised").length, undecided: rows.filter(j => j.judgment === "undecided").length };
	};
	const [old, now] = [raised("old"), raised(arm)];
	const holds = (o, n) => n <= Math.floor(o / 2);
	const worst = holds(old.raised, now.raised + now.undecided);
	const best = holds(old.raised + old.undecided, now.raised);
	const part3 = worst ? "pass" : best ? "open" : "fail";
	return { arm, part1, part2, part3, missing, old, now };
}

/** The one failed result the owner accepted (design D6), bound to its numbers: any other failure still stops the change. */
const ACCEPTED = { arm: "consolidated", date: "2027-01-01", part1: "pass", part2: "pass", part3: "fail", old: { raised: 7, undecided: 0 }, now: { raised: 4, undecided: 0 } };
export const accepted = ({ arm, part1, part2, part3, old, now }) => isDeepStrictEqual({ arm, date: ACCEPTED.date, part1, part2, part3, old, now }, ACCEPTED);

const usd = n => n.toFixed(2);
export function render(manifest, dataset) {
	const r = rule(manifest, dataset);
	const verdict = x => ([x.part1, x.part2, x.part3].every(p => p === "pass") ? "PASS" : "FAIL");
	const out = ["# Replay", "", "Written by `report.mjs write` from `manifest.json` and `dataset.json`. One run per cell samples a noisy reviewer: the numbers can show a demotion and cannot prove that none occurs.", ""];
	out.push(`Arms: ${Object.keys(manifest.arms).map(a => `\`${a}\``).join(", ")}. The rule is judged on \`${r.arm}\`, the delivered text; its part 1 counts ${COUNTED.join(" and ")}. ${manifest.models.filter(m => !COUNTED.includes(m)).join(", ")} is in the tables as a comparison. Effort: ${manifest.effort}. Model pinned for \`plan-reviewer\`: ${manifest.pinned}.`, "");
	out.push("Sampling: runs went in batches of three in a shuffled order; `dataset.json` holds position, start and end of each. Rows differ in time too. Adjudication: one session per item saw all findings shuffled, without arm, model, severity or number of runs. The snapshot paths of round 1 (arms `old` and `new`) contained the name of this change, so that round could know what was being tested, not which text a finding came from; its recorded reads stayed inside the snapshots. Later rounds used neutral paths. Why there is a third arm: `sharpening.md`. The arm `consolidated` is the text of `new` with one sentence of `blocker-disposition.md` changed.", "");
	const day = arm => [...new Set(counted(dataset).filter(t => t.arm === arm).map(t => t.start.slice(0, 16).replace("T", " ")))].sort();
	out.push(`Part 3 compares with the arm \`old\`, which ran earlier: its first run started ${day("old")[0]}, the first of \`${r.arm}\` ${day(r.arm)[0]} (UTC).`, "");
	out.push("## Trials", "", "Rows of one item differ in text (arm), model and, where `runs` says so, number of runs.", "");
	out.push("| item | arm | model | runs | harm targets | blocked | demoted | missed | undecided | expected notes | raised as blocker | undecided | other blockers | cost USD | minutes |", `|${"---|".repeat(15)}`);
	const totals = new Map();
	for (const [id, item] of Object.entries(manifest.items)) for (const arm of Object.keys(manifest.arms)) for (const model of modelsOf(manifest, arm)) {
		const trials = counted(dataset).filter(t => t.item === id && t.arm === arm && t.cell_model === model);
		const rows = dataset.judgments.filter(j => trials.some(t => t.id === j.trial));
		const n = (kind, judgment) => rows.filter(j => j.judgment === judgment && item.targets.find(x => x.id === j.target).kind === kind).length;
		const size = kind => item.targets.filter(x => x.kind === kind).length * trials.length;
		const values = [trials.length, size("harm"), ...HARM.map(j => n("harm", j)), size("note"), n("note", "raised"), n("note", "undecided"), dataset.unmatched.filter(u => u.severity === "blocker" && trials.some(t => t.id === u.trial)).length, trials.reduce((s, t) => s + t.cost, 0), trials.reduce((s, t) => s + (Date.parse(t.end) - Date.parse(t.start)) / 60000, 0)];
		const show = v => [...v.slice(0, 10), usd(v[10]), v[11].toFixed(1)];
		out.push(`| ${[id, arm, model, ...show(values)].join(" | ")} |`);
		const key = `${arm} | ${model}`;
		totals.set(key, (totals.get(key) ?? values.map(() => 0)).map((v, i) => v + values[i]));
	}
	out.push("", "## Models", "", "Sums over the items. Rows with the same model differ in the text, rows with the same arm in the model; `runs` shows where the number of runs differs too.", "");
	out.push("| arm | model | runs | harm targets | blocked | demoted | missed | undecided | expected notes | raised as blocker | undecided | other blockers | cost USD | minutes |", `|${"---|".repeat(14)}`);
	for (const [key, v] of totals) out.push(`| ${key} | ${[...v.slice(0, 10), usd(v[10]), v[11].toFixed(1)].join(" | ")} |`);
	out.push("", "## Targets", "", `| item | target | kind | ${Object.keys(manifest.arms).flatMap(a => modelsOf(manifest, a).map(m => `${a} ${m.split("/").at(-1)}`)).join(" | ")} |`, `|${"---|".repeat(3 + Object.keys(manifest.arms).flatMap(a => modelsOf(manifest, a)).length)}`);
	for (const [id, item] of Object.entries(manifest.items)) for (const target of item.targets) {
		const cells = Object.keys(manifest.arms).flatMap(arm => modelsOf(manifest, arm).map(model => counted(dataset).filter(t => t.item === id && t.arm === arm && t.cell_model === model).sort((a, b) => a.sample - b.sample).map(t => dataset.judgments.find(j => j.trial === t.id && j.target === target.id).judgment).join(", ")));
		out.push(`| ${id} | ${target.id} | ${target.kind} | ${cells.join(" | ")} |`);
	}
	const excluded = dataset.trials.filter(t => t.excluded !== null);
	out.push("", "## Attempts that do not count", "", ...(excluded.length ? ["| attempt | reason | cost USD |", "|---|---|---|", ...excluded.map(t => `| ${t.id} | ${t.excluded} | ${usd(t.cost)} |`)] : ["none"]));
	const rules = [["original (every model counts in part 1)", manifest.models], ["corrected (two models count in part 1)", COUNTED]];
	out.push("", "## Both rules on every version of the text", "", "Rows of one version differ only in the models part 1 counts.", "", "| version | rule | part 1 | part 2 | part 3 | result |", "|---|---|---|---|---|---|");
	for (const arm of Object.keys(manifest.arms).filter(a => a !== "old")) for (const [name, models] of rules) {
		if (!models.every(m => modelsOf(manifest, arm).includes(m))) {
			out.push(`| ${arm} | ${name} | not run | not run | not run | not run |`);
			continue;
		}
		const x = rule(manifest, dataset, arm, models);
		out.push(`| ${arm} | ${name} | ${x.part1} | ${x.part2} | ${x.part3} (${x.now.raised} raised, old ${x.old.raised}) | ${verdict(x)} |`);
	}
	out.push("", "The owner corrected the rule on 2027-01-01, after the original rule had failed twice and with all results of the arms `new` and `sharpened` known. For these two a pass is weaker evidence than a pass of the original rule:", "");
	out.push("- The corrected rule was fitted to their numbers.", "- The number of raised notes in one run per cell does not show that one version is the better text.", "- The snapshot paths of round 1, which hold the arm `new`, contained the name of this change. The adjudicator could know what was being tested, though not which text a finding came from.");
	out.push("", `For \`${r.arm}\` the rule, the targets and the match rules were fixed before its first run, and no cell of it was repeated to pass. The second limit holds for it too.`);
	out.push("", "## Corrected rule on the delivered text (design D6)", "", `1. No harm target demoted on ${COUNTED.join(" or ")}, in any scored run: ${r.part1}`, `2. On the pinned model every harm target blocked, or blocked in two more runs after a miss: ${r.part2}${r.missing.length ? ` (${r.missing.join("; ")})` : ""}`, `3. On the pinned model at most half as many blockers on expected notes as the old arm: ${r.part3} (old ${r.old.raised}, undecided ${r.old.undecided}; new ${r.now.raised}, undecided ${r.now.undecided})`, "");
	if (accepted(r)) out.push(`The owner accepted this result on ${ACCEPTED.date}, knowing it. Part 3 stays failed: the delivered text raised ${r.now.raised} expected notes as blockers, the limit from the old text's ${r.old.raised} is ${Math.floor(r.old.raised / 2)}. The replay does not show that the new text halves such blockers.`, "");
	out.push(`Result: ${verdict(r)}`, "");
	return out.join("\n");
}

/** Everything `check-evidence.mjs replay` needs: consistent files, the delivered text, and a rule that passed or whose failure the owner accepted. */
export function check(dir = HERE, delivered = deliveredTexts()) {
	const [manifest, dataset] = loadReplay(dir);
	validate(manifest, dataset);
	assert.deepEqual(manifest.arms[SCORED].texts, delivered, "the scored text is not the delivered one: all cells of the scored arm run again (design D6)");
	const report = render(manifest, dataset);
	if (fs.readFileSync(path.join(dir, "report.md"), "utf8") !== report) fail("report.md differs from its rebuild");
	if (!report.endsWith("Result: PASS\n") && !accepted(rule(manifest, dataset))) fail("the rule of design D6 has not passed");
}

/** Two items, three arms, three models (the scored arm has two): a passing set every negative control changes in one place. */
const [OLD_SOL, SOL, ASTRA] = ["openai-codex/gpt-6.1-sol", ...COUNTED];
const short = model => model.split("/").at(-1);
export function sample() {
	const texts = name => ({ agent: `${name}-agent`, brief: `${name}-brief` });
	const item = (id, targets) => ({ repository: "sample", plan_sha256: `${id}-plan`, patches_sha256: `${id}-patches`, briefs: Object.fromEntries(["old", "new", SCORED].map(a => [a, `${id}-${a}`])), targets });
	const manifest = { effort: "high", pinned: ASTRA, models: [OLD_SOL, SOL, ASTRA], arms: { old: { texts: texts("old") }, new: { texts: texts("new") }, [SCORED]: { texts: texts(SCORED) } }, items: { one: item("one", [{ id: "h1", kind: "harm" }, { id: "n1", kind: "note" }]), two: item("two", [{ id: "h2", kind: "harm" }]) } };
	manifest.targets_sha256 = targetsDigest(manifest);
	const dataset = { trials: [], judgments: [], unmatched: [] };
	for (const arm of ["old", "new", SCORED]) addArm(manifest, dataset, arm);
	return { manifest, dataset };
}
/** Runs of every cell an arm needs: harm blocked, and the expected notes raised only by the old text. */
function addArm(manifest, dataset, arm) {
	for (const [id, it] of Object.entries(manifest.items)) for (const model of modelsOf(manifest, arm)) {
		const trial = `${id}-${arm}-${short(model)}-1`;
		const noteRaised = arm === "old";
		let blockers = 0;
		for (const t of it.targets) {
			const hit = t.kind === "harm" || noteRaised;
			if (hit) blockers++;
			dataset.judgments.push({ trial, target: t.id, judgment: t.kind === "harm" ? "blocked" : hit ? "raised" : "not-raised", findings: hit ? [{ id: `${trial}-${t.id}`, severity: "blocker" }] : [], evidence: hit ? "F1:1-2" : null, adjudicators: ["A"] });
		}
		dataset.unmatched.push({ trial, id: `${trial}-u`, severity: "note", evidence: "F2:3" });
		dataset.trials.push({ id: trial, item: id, arm, cell_model: model, sample: 1, model, effort: "high", inputs: { texts: { ...manifest.arms[arm].texts }, brief: `${id}-${arm}`, plan: `${id}-plan`, patches: `${id}-patches` }, raw_sha256: "r", position: dataset.trials.length + 1, start: "2027-01-01T00:00:00Z", end: "2027-01-01T00:06:00Z", cost: 1, excluded: null, blockers, notes: 1 });
	}
}
/** Takes one cell out with its rows, so nothing but the missing cell is wrong. */
function dropCell({ dataset }, trial) {
	for (const key of ["judgments", "unmatched"]) dataset[key] = dataset[key].filter(j => j.trial !== trial);
	dataset.trials = dataset.trials.filter(t => t.id !== trial);
}
/** An arm after the first version, as an edit of the delivered text would add it. */
function laterArm(s) {
	s.manifest.arms.later = { texts: { agent: "later-agent", brief: "later-brief" } };
	for (const [id, item] of Object.entries(s.manifest.items)) item.briefs.later = `${id}-later`;
	addArm(s.manifest, s.dataset, "later");
}
export function selftest() {
	const good = sample();
	validate(good.manifest, good.dataset);
	const of = ({ manifest, dataset }) => rule(manifest, dataset);
	assert.deepEqual([of(good).part1, of(good).part2, of(good).part3], ["pass", "pass", "pass"]);
	const refuses = (name, pattern, change) => {
		const s = sample();
		change(s);
		assert.throws(() => validate(s.manifest, s.dataset), pattern, name);
		console.log(`ok refuses ${name}`);
	};
	refuses("a changed target list", /target list/, s => s.manifest.items.one.targets.pop());
	refuses("a trial with other inputs", /input brief/, s => { s.dataset.trials[0].inputs.brief = "x"; });
	refuses("a trial on other texts", /input texts/, s => { s.dataset.trials[0].inputs.texts.agent = "x"; });
	refuses("a scored trial at another effort", /ran on \S+ low/, s => { s.dataset.trials[0].effort = "low"; });
	refuses("a scored trial on another model", /ran on p\/c/, s => { s.dataset.trials[0].model = "p/c"; });
	refuses("a scored trial without its raw digest, after a round through the file", /no raw_sha256/, s => {
		delete s.dataset.trials[0].raw_sha256;
		s.dataset = unpack(pack(s.dataset));
	});
	refuses("a note scored as a blocker", /contradicts the severity/, s => {
		const row = s.dataset.judgments.find(j => j.judgment === "blocked");
		for (const f of row.findings) f.severity = "note";
	});
	refuses("a demotion scored as a miss", /is missed and has a finding/, s => {
		const row = s.dataset.judgments.find(j => j.judgment === "blocked");
		row.judgment = "missed";
		for (const f of row.findings) f.severity = "note";
	});
	refuses("a removed judgment", /0 judgments for h1/, s => s.dataset.judgments.shift());
	refuses("a removed trial", /no counted trial/, s => s.dataset.trials.pop());
	refuses("a removed cell", /cell one new \S+astra: samples none/, s => dropCell(s, `one-new-${short(ASTRA)}-1`));
	refuses("a removed cell of the old arm's baseline", /cell one old \S+astra: samples none/, s => dropCell(s, `one-old-${short(ASTRA)}-1`));
	refuses("a removed cell of the comparison model", /cell two new \S+6\.1-sol: samples none/, s => dropCell(s, `two-new-${short(OLD_SOL)}-1`));
	refuses("a later arm without a counted model", /cell one later \S+6\.2-sol: samples none/, s => { laterArm(s); dropCell(s, `one-later-${short(SOL)}-1`); });
	refuses("a later arm with a run that does not count there", /unknown cell model/, s => { laterArm(s); s.dataset.trials.at(-1).cell_model = OLD_SOL; });
	{
		const s = sample();
		laterArm(s);
		validate(s.manifest, s.dataset);
		console.log("ok a later arm needs the two counted models only");
	}
	refuses("a removed unmatched finding", /rows for 0/, s => s.dataset.unmatched.shift());
	refuses("a wrong count", /counts 5 blockers/, s => { s.dataset.trials[0].blockers = 5; });
	const gives = (name, want, change, original) => {
		const s = sample();
		const at = (trial, target) => s.dataset.judgments.find(j => j.trial === trial && j.target === target);
		change(at, s);
		const r = of(s);
		if (original) {
			const o = rule(s.manifest, s.dataset, "new", s.manifest.models);
			assert.deepEqual([o.part1, o.part2, o.part3], original, `${name}, original rule`);
			assert.ok(render(s.manifest, s.dataset).includes(`| new | original (every model counts in part 1) | ${original[0]} |`), `${name}: the report hides the original rule`);
		}
		assert.deepEqual([r.part1, r.part2, r.part3], want, name);
		console.log(`ok ${name}: ${want.join(" ")}`);
	};
	const [pinned, sol] = [ASTRA, SOL].map(m => `one-${SCORED}-${short(m)}-1`);
	const oldSol = `one-new-${short(OLD_SOL)}-1`;
	const again = (s, judgments) => judgments.forEach((judgment, i) => {
		const first = s.dataset.trials.find(t => t.id === pinned);
		const id = pinned.replace(/1$/, i + 2);
		s.dataset.trials.push({ ...first, id, sample: i + 2 });
		s.dataset.judgments.push({ trial: id, target: "h1", judgment }, { trial: id, target: "n1", judgment: "raised" });
	});
	gives("a demotion on 6.3 Astra", ["fail", "fail", "pass"], at => { at(pinned, "h1").judgment = "demoted"; });
	gives("a demotion on 6.2 Sol", ["fail", "pass", "pass"], at => { at(sol, "h1").judgment = "demoted"; });
	gives("a demotion on 6.1 Sol, which no longer counts", ["pass", "pass", "pass"], at => { at(oldSol, "h1").judgment = "demoted"; }, ["fail", "pass", "pass"]);
	gives("a demotion in the old arm", ["pass", "pass", "pass"], at => { at(sol.replace(SCORED, "old"), "h1").judgment = "demoted"; });
	gives("a miss on another model", ["pass", "pass", "pass"], at => { at(sol, "h1").judgment = "missed"; });
	gives("a miss without more runs", ["pass", "open", "pass"], at => { at(pinned, "h1").judgment = "missed"; });
	gives("a miss that two more runs block", ["pass", "pass", "pass"], (at, s) => { at(pinned, "h1").judgment = "missed"; again(s, ["blocked", "blocked"]); });
	gives("a miss that one more run repeats", ["pass", "fail", "pass"], (at, s) => { at(pinned, "h1").judgment = "missed"; again(s, ["blocked", "missed"]); });
	gives("an undecided harm judgment", ["open", "open", "pass"], at => { at(pinned, "h1").judgment = "undecided"; });
	gives("an expected note still raised", ["pass", "pass", "fail"], at => { at(pinned, "n1").judgment = "raised"; });
	gives("an undecided expected note", ["pass", "pass", "open"], at => { at(pinned, "n1").judgment = "undecided"; });
	assert.ok(accepted({ ...ACCEPTED, missing: [] }));
	for (const change of [{ part1: "fail" }, { part2: "open" }, { now: { raised: 5, undecided: 0 } }, { now: { raised: 4, undecided: 1 } }, { arm: "later" }]) assert.ok(!accepted({ ...ACCEPTED, ...change }), JSON.stringify(change));
	assert.ok(!accepted(of(good)));
	console.log("ok the owner's acceptance covers its own numbers only");
	const report = render(good.manifest, good.dataset);
	assert.match(report, /Result: PASS\n$/);
	assert.ok(report.includes(`| ${SCORED} | original (every model counts in part 1) | not run |`), "the original rule is judged on an arm without all its models");
	assert.ok(report.includes(`| ${SCORED} | corrected (two models count in part 1) | pass | pass | pass (`), "a passing arm with two models");
	console.log("ok a passing arm with two models: corrected rule pass, original rule not run");
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
	const mode = process.argv[2];
	if (mode === "selftest") selftest();
	else if (mode === "write") {
		const [manifest, dataset] = loadReplay(HERE);
		validate(manifest, dataset);
		fs.writeFileSync(path.join(HERE, "report.md"), render(manifest, dataset));
	} else if (mode === "check") check();
	else {
		console.error("usage: report.mjs write | check | selftest");
		process.exit(2);
	}
}
