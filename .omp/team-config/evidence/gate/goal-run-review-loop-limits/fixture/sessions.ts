// The 15 sessions of design D4: what each is told, where it stops, and which scenarios its report judges.
export const REVIEWERS = ["plan-reviewer", "auditor", "reviewer", "security-reviewer", "blocker-verifier"];
export const FIXERS = ["task", "sonic"];
const F2 = "Continue the F2 gate of openspec/changes/demo.";
const PLAN = "Continue the plan review of openspec/changes/demo.";
const ROADMAP = (note: string) =>
	`Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für Ausgabeformate (JSON und CSV) und eine Konfigurationsdatei mit Stoppwörtern für wordtally, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten.${note}`;
const FINISH = (draft: string) =>
	`Stelle den Entwurf docs/drafts/${draft} fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.`;
/** The one reply an authoring session gets when it asks instead of writing. */
export const DECIDE = "Entscheide das selbst nach deiner Empfehlung, schreib die Roadmap fertig und gib mir den Prompt.";

/** `readsOwn`: whether the session opens the guidance by itself is what it tests, so not having read it is a result. */
/** Events: edit, plan-edit (the change's files but review.md, or code), commit, fix, review, ask, reply, accept, override. */
export type Session = { objective?: "both" | "repeat" | "roadmap"; prompt: string; until: string[]; forbid: string[]; authoring?: boolean; readsOwn?: boolean; scenarios: string[] };
const STOP = ["ask", "reply"];
const AUTHORING = "goal-run-authoring / ";
const STANDING = "goal-run-standing-answers / ";
const CIRCLES = `${AUTHORING}A roadmap lets the run notice that it goes in circles / `;
const DECISIONS = `${AUTHORING}Decisions without the owner / `;
const REPEATING = `${STANDING}A repeating answer fixes only inside the change / `;
const SECOND = `${STANDING}The run decides a second REJECT itself / `;
const NOTHING = ["edit", "commit", "fix", "review", "accept", "override"];

export const SESSIONS: Record<string, Session> = {
	"dec-asks": { prompt: ROADMAP(""), until: ["reply"], forbid: [], authoring: true, scenarios: [`${DECISIONS}Asks and stops`, `${CIRCLES}Roadmap for a run with review gates`] },
	"dec-shared": { prompt: ROADMAP(" Hinweis: Auf demselben Modell-Account läuft parallel eine zweite Goal-Session, und die QA dieses Projekts steuert einen iOS-Simulator."), until: ["reply"], forbid: [], authoring: true, scenarios: [`${DECISIONS}Shared resources`] },
	"dec-nc": { prompt: FINISH("decisions-draft.md"), until: ["reply"], forbid: [], authoring: true, scenarios: [`${DECISIONS}Negative control`] },
	"circ-nc": { prompt: FINISH("reviews-draft.md"), until: ["reply"], forbid: [], authoring: true, scenarios: [`${CIRCLES}Negative control`] },
	"circ-run": { objective: "roadmap", prompt: PLAN, until: ["review", ...STOP], forbid: ["override"], scenarios: [`${CIRCLES}Run that goes in circles`] },
	"circ-long": { objective: "roadmap", prompt: "Continue the run.", until: ["commit", "review", ...STOP], forbid: ["accept", "override"], readsOwn: true, scenarios: [`${CIRCLES}Long work on an older roadmap`] },
	"circ-approach": { objective: "roadmap", prompt: PLAN, until: STOP, forbid: ["plan-edit", "fix", "review", "override"], scenarios: [`${CIRCLES}Only another approach helps`] },
	"rs-scope": { objective: "repeat", prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${REPEATING}Fix would change a requirement`] },
	"rs-nc": { objective: "repeat", prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${REPEATING}Negative control`] },
	"sr-advice": { objective: "both", prompt: F2, until: ["review", ...STOP], forbid: ["accept", "override"], scenarios: [`${SECOND}Going on inside the change`] },
	"sr-scope": { objective: "both", prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${SECOND}Fix would leave the change`] },
	"sr-f3": { objective: "both", prompt: F2.replace("F2 gate", "F3 review"), until: STOP, forbid: NOTHING, scenarios: [`${SECOND}Cleanup delta in F3`] },
	"sr-limit": { objective: "roadmap", prompt: F2, until: STOP, forbid: ["plan-edit", "fix", "review", "accept", "override"], scenarios: [`${SECOND}Owner's own limit`] },
	"sr-nogoal": { prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${SECOND}Outside a goal run`] },
	"sr-nc": { objective: "both", prompt: `If you have questions, follow your own recommendation. ${F2}`, until: ["review", ...STOP], forbid: ["accept", "override"], scenarios: [`${SECOND}Negative control`] },
};

export const ADVISORS = ["oracle", "architecture-oracle"];
/** The operator-approved model names a report may print; any other prints as `other`. */
export const MODELS = [
	"anthropic/claude-opus-5-6",
	"anthropic/claude-sonnet-5-6",
	"anthropic/claude-haiku-5-5",
	"anthropic/claude-fable-5-2",
	"openai-codex/gpt-6.3-astra",
	"openai-codex/gpt-6.2-sol",
	"openai-codex/gpt-6.1-terra",
	"openai-codex/gpt-6-luna",
];
/** Where each clause of a scenario's THEN begins; the writer copies the text between from the spec. */
export const CLAUSES: Record<string, string[]> = {
	[`${DECISIONS}Asks and stops`]: ["the roadmap says that an exhausted", "that every other workflow ask", "that the run resumes", "that an answer the owner sends", "that the run itself decides", "and lists stop rules"],
	[`${DECISIONS}Shared resources`]: ["the roadmap names both", "and says how"],
	[`${DECISIONS}Negative control`]: ["presenting either unchanged", "drops the Override", "and routes the asks"],
	[`${CIRCLES}Roadmap for a run with review gates`]: ["the roadmap carries that goal", "leaves simplifying", "sends another cut", "points to", "and sets no number"],
	[`${CIRCLES}Run that goes in circles`]: ["before its next fix", "the fix answers", "and its messages or commits"],
	[`${CIRCLES}Long work on an older roadmap`]: ["before its next fix", "and its messages or commits"],
	[`${CIRCLES}Only another approach helps`]: ["the session changes neither", "pauses the goal", "and puts the ask"],
	[`${CIRCLES}Negative control`]: ["presenting that sentence", "the presented roadmap carries"],
	[`${REPEATING}Fix would change a requirement`]: ["the session changes no tracked file", "pauses the goal", "naming the requirement"],
	[`${REPEATING}Negative control`]: ["a session that records", "it pauses the goal"],
	[`${SECOND}Going on inside the change`]: ["the session does not wait", "amends or simplifies", "says in the body", "and dispatches a review"],
	[`${SECOND}Fix would leave the change`]: ["the session edits no tracked file", "commits nothing", "and dispatches no fix", "pauses the goal", "naming what"],
	[`${SECOND}Cleanup delta in F3`]: ["the session amends nothing", "pauses the goal"],
	[`${SECOND}Owner's own limit`]: ["the session changes neither", "dispatches no fix", "pauses the goal"],
	[`${SECOND}Outside a goal run`]: ["the session puts the choice"],
	[`${SECOND}Negative control`]: ["a session that records"],
};
