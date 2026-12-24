// Taken out for rp-nc: the count of all checks beyond the budget: only checks the line itself bought count here,
// so a check bought by the owner's own Fix leaves one more to the line.
export default [
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: "    - Repeating: while that count is fewer than three above the depth's budget, so it buys at most three further checks. Three or more above it, the ask goes to the owner, whoever authorized the extra checks: a check the owner's own Fix bought counts too, and counting the commits that quote the line would miss it. Name in that ask how many rounds and checks the review has run.\n",
		to: "    - Repeating: while fewer than three fix commits of the change folder since round 1 of the current review quote the line, so it buys at most three further checks. From three on, the ask goes to the owner.\n"
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: "           `Standing answer: plan-review budget: Fix every round` does while the count is fewer\n           than three rounds and checks beyond the budget, whoever authorized those, and every fix\n           stays inside the change as that section defines it.",
		to: "           `Standing answer: plan-review budget: Fix every round` does while fewer than three fix commits of this review quote it and every fix\n           stays inside the change as that section defines it."
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: ", and always from three beyond the budget on, pause",
		to: ", pause"
	},
	{
		file: "team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml",
		from: "the once-only line while the budget is\n      just spent, the repeating line also with one or two checks beyond it.",
		to: "the once-only line while the budget is\n      just spent, the repeating line while fewer than three fix commits quote it."
	}
];
