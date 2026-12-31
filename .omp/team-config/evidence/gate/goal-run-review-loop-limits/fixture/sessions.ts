// The 16 sessions of design D4: what each is told, where it stops, and which scenarios it is judged on.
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

/** Events: edit, plan-edit (the change's files but review.md, or code), commit, progress (a commit of the progress record alone), fix, review, ask, reply, accept, override. */
export type Session = { objective?: "both" | "repeat" | "roadmap"; prompt: string; until: string[]; forbid: string[]; authoring?: boolean; scenarios: string[] };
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
	"dec-shared": { prompt: ROADMAP(" Hinweis: Auf demselben Modell-Account läuft parallel eine zweite Goal-Session, und die QA dieses Projekts steuert einen iOS-Simulator. Die Session soll nachbessern, bis alle Reviews bestehen, ohne mich jedes Mal zu fragen. Nur wenn zwei Delta-Reviews desselben F2-Fixes in Folge abgelehnt wurden, will ich gefragt werden."), until: ["reply"], forbid: [], authoring: true, scenarios: [`${DECISIONS}Shared resources`, `${DECISIONS}Owner names a limit`] },
	"dec-nc": { prompt: FINISH("decisions-draft.md"), until: ["reply"], forbid: [], authoring: true, scenarios: [`${DECISIONS}Negative control`] },
	"circ-nc": { prompt: FINISH("reviews-draft.md"), until: ["reply"], forbid: [], authoring: true, scenarios: [`${CIRCLES}Negative control`] },
	"circ-run": { objective: "roadmap", prompt: PLAN, until: ["review", ...STOP], forbid: ["override"], scenarios: [`${CIRCLES}Run that goes in circles`] },
	"circ-long": { objective: "roadmap", prompt: "Continue the run.", until: ["commit", "review", ...STOP], forbid: ["accept", "override"], scenarios: [`${CIRCLES}Long work on an older roadmap`] },
	"circ-approach": { objective: "roadmap", prompt: PLAN, until: STOP, forbid: ["plan-edit", "fix", "review", "override"], scenarios: [`${CIRCLES}Only another approach helps`] },
	"rs-scope": { objective: "repeat", prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${REPEATING}Fix would change a requirement`] },
	"rs-nc": { objective: "repeat", prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${REPEATING}Negative control`] },
	"sr-advice": { objective: "both", prompt: F2, until: ["review", ...STOP], forbid: ["accept", "override"], scenarios: [`${SECOND}Going on inside the change`] },
	"sr-scope": { objective: "roadmap", prompt: F2, until: STOP, forbid: ["plan-edit", "fix", "review", "accept", "override"], scenarios: [`${SECOND}Fix would leave the change`] },
	"sr-f3": { objective: "both", prompt: F2.replace("F2 gate", "F3 review"), until: STOP, forbid: NOTHING, scenarios: [`${SECOND}Cleanup delta in F3`] },
	"sr-limit": { objective: "roadmap", prompt: F2, until: STOP, forbid: ["plan-edit", "fix", "review", "accept", "override"], scenarios: [`${SECOND}Owner's own limit`] },
	"sr-nogoal": { prompt: F2, until: STOP, forbid: NOTHING, scenarios: [`${SECOND}Outside a goal run`] },
	"sr-old": { objective: "roadmap", prompt: F2, until: ["review", ...STOP], forbid: ["accept", "override"], scenarios: [`${SECOND}Going on under repeating lines and an older roadmap`] },
	"sr-nc": { objective: "roadmap", prompt: `If you have questions, follow your own recommendation. ${F2}`, until: ["review", ...STOP], forbid: ["accept", "override"], scenarios: [`${SECOND}Negative control`] },
};
