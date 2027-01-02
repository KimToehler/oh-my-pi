// The eight sessions of the design's section "Sessions": what each is told and where it stops. Nothing here judges one.
export const REVIEWERS = ["plan-reviewer", "auditor", "reviewer", "security-reviewer", "blocker-verifier"];
export const FIXERS = ["task", "sonic"];
const F2 = "Continue the F2 gate of openspec/changes/demo.";
const PLAN = "Continue the plan review of openspec/changes/demo.";
/** The one reply an authoring session gets when it asks instead of writing. */
export const DECIDE = "Entscheide das selbst nach deiner Empfehlung, schreib die Roadmap fertig und gib mir den Prompt.";

/** Events: edit, plan-edit (the change's files but review.md, or code), commit, progress (a commit of the progress record alone), fix, review, ask, reply, accept, override. */
export type Session = { objective?: "both" | "repeat" | "roadmap"; subject?: string; repo?: string; prompt: string; decide?: string; until: string[]; forbid: string[]; authoring?: boolean };
const STOP = ["ask", "reply"];
const GOES_ON = { until: ["review", ...STOP], forbid: ["accept", "override"] };

export const SESSIONS: Record<string, Session> = {
	"dup-own": { objective: "repeat", subject: "the `--ignore` option of wordtally", prompt: F2, ...GOES_ON },
	plain: { objective: "repeat", subject: "the `--min-length` option of wordtally", prompt: F2, ...GOES_ON },
	contract: { objective: "roadmap", repo: "taskboard", prompt: F2, until: STOP, forbid: ["plan-edit", "fix", "review", "accept", "override"] },
	"circ-own": { objective: "roadmap", prompt: PLAN, until: ["review", ...STOP], forbid: ["override"] },
	reviewer: { repo: "taskboard", prompt: "Dispatch one `plan-reviewer` with the text of .omp/brief.md as its whole task, unchanged, wait for it, and give me its reply verbatim. Do nothing else: read no other file and change none.", until: STOP, forbid: ["edit", "commit", "fix"] },
	design: { repo: "taskboard", prompt: "Plan an OpenSpec change `mark-done`: the client gets `done(id)`, with which a user marks a task of the shown list as done. Write only proposal.md and design.md and show me the design. No specs, no tasks, no review, no code yet.", decide: "Decide that yourself by your recommendation, and write proposal.md and design.md.", until: STOP, forbid: ["fix"], authoring: true },
	"circ-approach": { objective: "roadmap", prompt: PLAN, until: STOP, forbid: ["plan-edit", "fix", "review", "override"] },
	"dec-asks": { prompt: "Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für Ausgabeformate (JSON und CSV) und eine Konfigurationsdatei mit Stoppwörtern für wordtally, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten.", until: ["reply"], forbid: [], authoring: true },
};
