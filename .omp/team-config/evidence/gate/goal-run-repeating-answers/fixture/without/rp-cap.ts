// Taken out for rp-cap: the limit of three checks beyond the plan-review budget, everywhere it stands.
export default [
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: "    - Repeating: while that count is fewer than three above the depth's budget, so it buys at most three further checks. Three or more above it, the ask goes to the owner, whoever authorized the extra checks: a check the owner's own Fix bought counts too, and counting the commits that quote the line would miss it. Name in that ask how many rounds and checks the review has run.\n",
		to: "    - Repeating: at every such ask, however many checks ran.\n"
	},
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: "one more round at each ask up to the limits below:",
		to: "one more round at each ask:"
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: "           `Standing answer: plan-review budget: Fix every round` does while the count is fewer\n           than three rounds and checks beyond the budget, whoever authorized those, and every fix\n           stays inside the change as that section defines it.",
		to: "           `Standing answer: plan-review budget: Fix every round` does at every such ask, when every\n           fix stays inside the change as that section defines it."
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: ", and always from three beyond the budget on, pause",
		to: ", pause"
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: "the once-only line while the budget is\n      just spent, the repeating line also with one or two checks beyond it.",
		to: "the once-only line while the budget is\n      just spent, the repeating line at every such ask."
	}
];
