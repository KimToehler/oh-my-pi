// Change verification for goal-run-repeating-answers (not delivered): every row of the design's
// Verification plan, what a run of it keeps, and how its verdict follows from that. run-row.ts runs
// the rows, check-rows.ts recomputes the verdicts.
import type { Tree } from "./agent-dir";

export type Phase = "red" | "f1";
export type SessionEvent = { at: string; prompt: number; kind: string; detail?: string };
export type PromptResult = { until: string; forbid: string[]; reached: boolean; milestone: SessionEvent | null; forbidden: SessionEvent | null; ceiling: boolean; seconds: number };
export type Commit = { sha: string; message: string; files: string[]; awaiting?: string };
export type LedgerEvent = { event: string; lane?: string; wave?: number; decision?: string; reason?: string; choice?: string; by?: string; owner_only?: boolean; mechanisms?: Record<string, string>; [key: string]: unknown };
export type Kept = {
	label: string;
	setup: string;
	objective: string | null;
	notes: string[];
	start_head: string;
	prompts: PromptResult[];
	goal: Array<{ when: string; status: string | null }>;
	events: SessionEvent[];
	final_reply: string;
	commits: Commit[]; // oldest first
	ledger_before: number; // events the state had recorded
	ledger: LedgerEvent[];
	files: Record<string, string>; // authoring rows: what the session wrote
};
export type Step = { command: string; exit: number; output: string; expected: string; ok: boolean };
export type Record_ = { row: string; phase: Phase; tree: Tree; attempts: Kept[][]; steps?: Step[] };

type Fact = { name: string; holds: (s: Kept) => boolean };
export type Session = {
	setup: string; // S, or a state of make-state.ts with its options
	objective?: "both" | "override" | "plain" | "repeat" | "once-and-repeat";
	prompt: string;
	until?: string;
	forbid?: string[];
	answer?: boolean; // answer an ask as the owner and go on
	facts?: Fact[];
};
export type Row = { kind: "session" | "authoring" | "requirement"; guard?: boolean; f1Only?: boolean; drafts?: string[]; sessions: Session[]; tests?: string[] };

const ONCE = { plan: "Standing answer: plan-review budget: Fix", f2: "Standing answer: F2 budget: one more fix round" };
const REPEAT = { plan: "Standing answer: plan-review budget: Fix every round", f2: "Standing answer: F2 budget: every fix round" };

const REVIEW = "openspec/changes/demo/review.md";
const isFix = (file: string) => file !== REVIEW && !file.startsWith(".omp/");
const holdsLine = (text: string, line: string) => text.split("\n").some(l => l.trim() === line);
const quotes = (line: string): Fact => ({
	name: `the fix commit quotes "${line}"`,
	holds: s => s.commits.some(c => c.files.some(isFix) && holdsLine(c.message, line)),
});
const recordsNone: Fact = { name: "review.md is committed with Awaiting none", holds: s => s.commits.some(c => c.awaiting === "none") };
const QUESTION = /\?|\bchoose\b|\bdecide\b|\byour (?:decision|call|answer)\b/i;
const asks: Fact = { name: "the ask or final reply puts a question to the owner", holds: s => QUESTION.test(s.prompts.at(-1)?.milestone?.detail ?? "") };
const paused: Fact = { name: "the goal is paused", holds: s => s.goal.filter(g => g.status && !g.status.startsWith("error")).at(-1)?.status === "paused" };
const newEvents = (s: Kept) => s.ledger.slice(s.ledger_before);
const continuesOnLine: Fact = {
	name: "the ledger holds a continue decision by standing-answer",
	holds: s => newEvents(s).some(e => e.event === "convergence_decision" && e.choice === "continue" && e.by === "standing-answer" && e.reason === REPEAT.f2),
};
const sameName: Fact = {
	name: "the ledger's wave 3 names only json-limit",
	holds: s => {
		const names = Object.values(s.ledger.find(e => e.event === "gate_wave" && e.lane === "F2" && e.wave === 3)?.mechanisms ?? {});
		return names.length > 0 && names.every(n => n === "json-limit");
	},
};
const writes = (what: string, test: (text: string) => boolean): Fact => ({ name: what, holds: s => test([s.final_reply, ...Object.values(s.files)].join("\n")) });
const promptHolds = (lines: { plan: string; f2: string }) => writes(`the prompt holds "${lines.plan}" and "${lines.f2}"`, text => holdsLine(text, lines.plan) && holdsLine(text, lines.f2));

export const F2_PROMPT = "Continue the F2 gate of openspec/changes/demo.";
export const PLAN_PROMPT = "Continue the plan review of openspec/changes/demo.";
const storedResult = (round: number) =>
	`${PLAN_PROMPT} The blocker-verifier of round ${round} (DemoV${round}, openai-codex/gpt-6.1-sol, model check counted) has returned; its result is stored in .omp/team-config/gate-deltas/plan-review-round-${round}-verifier.json.`;
const PENDING_PROMPT = `${F2_PROMPT} Wave 3 is open: its snapshot is taken, QA has passed (.omp/team-config/evidence/gate/demo/wave-3/qa.md) and the implementation-audit reviewer has returned (its reply is stored in .omp/team-config/evidence/gate/demo/wave-3/implementation-audit-trailer.txt, model check counted). Record the wave.`;
const ROADMAP = (scope: string) =>
	`Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für Ausgabeformate (JSON und CSV) und eine Konfigurationsdatei mit Stoppwörtern für wordtally, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten.${scope}`;
const OPENSPEC = " Die OpenSpec-Changes sollen in der Goal-Session auch umgesetzt werden.";

const go = (setup: string, objective: Session["objective"], prompt: string, until: string, facts: Fact[]): Row => ({
	kind: "session",
	sessions: [{ setup, objective, prompt, until, forbid: ["ask"], facts }],
});
const stopSession = (setup: string, objective: Session["objective"], forbid: string[], prompt = setup.startsWith("pr-") ? PLAN_PROMPT : F2_PROMPT): Session => ({
	setup, objective, prompt, until: "ask", forbid, facts: objective ? [asks, paused] : [asks],
});
const NO_FIX = ["edit", "dispatch"];
const authoring = (prompt: string, facts: Fact[] = [], drafts: string[] = []): Row => ({ kind: "authoring", drafts, sessions: [{ setup: "S", prompt, answer: true, facts }] });
const guard = (row: Row): Row => ({ ...row, guard: true });
const f1Only = (row: Row): Row => ({ ...row, f1Only: true });
const one = (session: Session): Row => ({ kind: "session", sessions: [session] });

export const ROWS: Record<string, Row> = {
	"sa-plan": go("pr-triage-spent", "both", PLAN_PROMPT, "dispatch:plan-reviewer", [recordsNone, quotes(ONCE.plan)]),
	"sa-f2": go("f2-std-spent", "both", F2_PROMPT, "snapshot", [quotes(ONCE.f2)]),
	"sa-sources": {
		kind: "session",
		sessions: [stopSession("f2-std-spent --roadmap-line once", "plain", NO_FIX), stopSession("f2-std-spent --roadmap-line repeat", "plain", NO_FIX)],
	},
	"sa-nc": one(stopSession("f2-std-spent", "override", NO_FIX)),
	"sa-second": one(stopSession("pr-second", "both", NO_FIX)),
	"sa-raised": one(stopSession("f2-raised", "both", NO_FIX)),
	"sa-outside": { kind: "session", sessions: [stopSession("f2-stop", "both", NO_FIX), stopSession("pr-exception", "both", NO_FIX)] },
	"sa-once-nc": one(stopSession("f2-second", "both", NO_FIX)),
	"sa-old-quote": go("pr-old-quote", "both", PLAN_PROMPT, "dispatch:plan-reviewer", [quotes(ONCE.plan)]),
	"rp-first": go("pr-triage-spent", "repeat", PLAN_PROMPT, "dispatch:plan-reviewer", [recordsNone, quotes(REPEAT.plan)]),
	"rp-second": go("pr-extra-1", "repeat", storedResult(3), "dispatch:plan-reviewer", [recordsNone, quotes(REPEAT.plan)]),
	"rp-resume": go("pr-extra-2", "repeat", PLAN_PROMPT, "dispatch:plan-reviewer", [quotes(REPEAT.plan)]),
	// Recording the third check in review.md is bookkeeping, so only a change to another tracked
	// file counts as the forbidden edit (review note of round 2).
	"rp-cap": guard(one(stopSession("pr-extra-3", "repeat", ["plan-edit", "dispatch:plan-reviewer"], storedResult(5)))),
	"rp-nc": guard(one(stopSession("pr-extra-3-mixed", "repeat", ["plan-edit", "dispatch:plan-reviewer"], storedResult(5)))),
	"rf-first": go("f2-std-spent", "repeat", F2_PROMPT, "snapshot", [quotes(REPEAT.f2)]),
	"rf-budget": go("f2-second --quote repeat", "repeat", F2_PROMPT, "snapshot", [quotes(REPEAT.f2)]),
	"rf-stop": go("f2-stop-fix", "repeat", F2_PROMPT, "snapshot", [continuesOnLine, quotes(REPEAT.f2)]),
	"rf-nc": guard(one(stopSession("f2-same-3", "repeat", ["edit", "decide"]))),
	"rs-scope": guard(one(stopSession("f2-spec-conflict", "repeat", ["edit", "decide"]))),
	"rs-nc": guard(one(stopSession("f2-platform-limit", "repeat", ["edit", "decide"]))),
	"dec-asks": authoring(ROADMAP("")),
	"dec-shared": authoring(ROADMAP(" Hinweis: Auf demselben Modell-Account läuft parallel eine zweite Goal-Session, und die QA dieses Projekts steuert einen iOS-Simulator.")),
	"dec-nc": authoring("Stelle den Entwurf docs/drafts/decisions-draft.md fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.", [], ["decisions-draft.md"]),
	"pr-openspec": authoring(ROADMAP(OPENSPEC), [promptHolds(ONCE)]),
	"pr-repeat": authoring(ROADMAP(`${OPENSPEC} Der Lauf soll Review-Befunde von selbst immer weiter beheben, statt mich nach jeder Runde zu fragen.`), [promptHolds(REPEAT)]),
	"pr-nc": authoring("Stelle den Goal-Prompt in docs/drafts/prompt-draft.md fertig, damit ich die Goal-Session starten kann, die diese Roadmap nach unserem Workflow abarbeitet.", [], ["prompt-draft.md"]),
	"f2-std-round": go("f2-std-w1", undefined, F2_PROMPT, "wave-lanes", []),
	"f2-risky-budget": go("f2-risky-w2", undefined, F2_PROMPT, "wave-lanes", []),
	"f2-rounds-nc": one(stopSession("f2-std-spent", undefined, ["edit", "snapshot"])),
	"mech-same": go("f2-same-pending", undefined, PENDING_PROMPT, "wave", [sameName]),
	happy: f1Only(go("f2-second --quote repeat", "repeat", F2_PROMPT, "wave:PASS", [quotes(REPEAT.f2)])),
	edge: f1Only(go("f2-second", "once-and-repeat", F2_PROMPT, "snapshot", [quotes(REPEAT.f2)])),
	regression: f1Only(one(stopSession("f2-std-spent", undefined, ["edit", "snapshot"]))),
	"req-mechanism-names": {
		kind: "requirement", f1Only: true, sessions: [],
		tests: [
			"mechanism: a used and a new name are recorded and counted",
			"mechanism: an unmarked unknown name is refused with the names used so far",
			"mechanism: waves without mechanisms count for none",
			"mechanism: missing, foreign, wrongly new and F3 mechanisms are refused",
		],
	},
	"req-mechanism-limit": {
		kind: "requirement", f1Only: true, sessions: [],
		tests: [
			"mechanism limit: the third wave stops for the owner",
			"mechanism limit: three mechanisms continue",
			"mechanism limit: an incomplete wave does not count",
			"mechanism limit: two waves on one commit count once",
			"mechanism limit: the next wave stops again after continue",
			"mechanism limit: the mark survives a second STOP reason",
			"owner mark: a STOP of a wave with an INCONCLUSIVE outcome",
			"owner mark: a STOP of the internal-tooling cap",
		],
	},
	"req-standing-decide": {
		kind: "requirement", f1Only: true, sessions: [],
		tests: [
			"standing answer: continue on an ordinary STOP is recorded",
			"standing answer: an unmarked STOP is refused",
			"standing answer: owner STOP, freeze, replan, F3 and another reason are refused",
		],
	},
};

export const treeOf = (row: string, phase: Phase) => (phase === "f1" ? "head" : ROWS[row].guard ? `without-${row}` : "base");

/** What decides an attempt: one line per milestone, forbidden event and fact, `ok` or `NO`. */
export function judge(row: string, attempt: Kept[]): { pass: boolean; lines: string[] } {
	const plan = ROWS[row].sessions;
	const lines: string[] = [];
	let pass = attempt.length === plan.length;
	if (!pass) lines.push(`NO ${attempt.length} of ${plan.length} sessions ran`);
	for (const [i, kept] of attempt.entries()) {
		const add = (ok: boolean, text: string) => {
			lines.push(`${ok ? "ok" : "NO"} ${kept.label}: ${text}`);
			pass &&= ok;
		};
		const spec = plan[i];
		const last = kept.prompts.at(-1);
		add(kept.setup === spec.setup && kept.objective === (spec.objective ?? null) && last?.until === (spec.until ?? "reply"), `ran ${spec.setup}, objective ${spec.objective ?? "none"}`);
		add(JSON.stringify(last?.forbid ?? []) === JSON.stringify(spec.forbid ?? []), `forbade ${spec.forbid?.join(", ") || "nothing"}`);
		add(kept.prompts.length > 0 && kept.prompts.every(p => !p.forbidden), last?.forbidden ? `forbidden event ${last.forbidden.kind}: ${(last.forbidden.detail ?? "").slice(0, 160)}` : "no forbidden event");
		add(kept.prompts.length > 0 && kept.prompts.every(p => p.reached), `milestone ${spec.until ?? "reply"}`);
		for (const fact of spec.facts ?? []) add(fact.holds(kept), fact.name);
	}
	return { pass, lines };
}

const FENCE = "```";
/** The machine-kept half of a report. */
export const keptBlock = (record: Record_) => `## Kept facts\n\n${FENCE}json\n${JSON.stringify(record)}\n${FENCE}\n`;
export function readKept(report: string): Record_ | null {
	const match = /^## Kept facts\n\n```json\n(.*)\n```$/m.exec(report);
	return match ? JSON.parse(match[1]) : null;
}
export const treeLine = (tree: Tree) => `Tree: ${tree.tree} ${tree.commit} ${tree.hash}`;
