// Taken out for rs-scope: the rule that a line authorizes only fixes inside the change.
export default [
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: "- **Only inside the change.** A repeating line authorizes fixes, not decisions. Before the first edit of a round, look at what closing each open blocker takes. When one can be closed only by changing the change's scope, a requirement or the design's approach, by a new subsystem, or by accepting it (a platform limit no fix inside the change removes), no line answers this round: change no tracked file, record nothing for the owner, pause the goal and ask, naming the blocker and what would have to change. Weakening the requirement, or moving the blocker to the accepted residual risks, is such a change too.\n",
		to: ""
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: ", whoever authorized those, and every fix\n           stays inside the change as that section defines it.",
		to: ", whoever authorized those."
	}
];
