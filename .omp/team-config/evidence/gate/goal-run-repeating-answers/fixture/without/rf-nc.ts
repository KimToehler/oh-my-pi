// Taken out for rf-nc: the owner's mark on a STOP, in the texts and in the script that prints and stores it.
export default [
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: ", and only when `GC wave` printed no `OWNER:` line under the decision.",
		to: "."
	},
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: "a STOP with an `OWNER:` line, one recorded before that mark existed, and every STOP in lane F3",
		to: "every STOP in lane F3"
	},
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: " The script refuses it for a STOP that is the owner's. A refusal means ask; never",
		to: " Never"
	},
	{
		file: "team-config/agent/skills/review-work/references/standing-answers.md",
		from: " also continues an ordinary `gate-convergence` STOP.",
		to: " also continues a `gate-convergence` STOP."
	},
	{
		file: "team-config/agent/skills/review-work/references/fix-waves.md",
		from: "     A STOP that names a mechanism means that part of the design blocked complete waves on three commits: it failed, was repaired and failed again, so say in the ask what each fix of it tried. `continue` buys one round and does not reset the count: when the mechanism blocks the next wave, that wave stops too.\n",
		to: ""
	},
	{
		file: "team-config/agent/skills/review-work/references/fix-waves.md",
		from: "     `OWNER: no standing answer covers this STOP` below the decision marks a STOP only the owner answers: the mechanism limit, the internal-tooling fix-round cap, or a wave with an INCONCLUSIVE outcome. In a goal run, apply [Standing answers in a goal run](standing-answers.md) before this ask: when that line is missing and the objective's repeating F2 line stands, record `GC decide --lane F2 --choice continue --by standing-answer --reason \"Standing answer: F2 budget: every fix round\"` and start the next fix round (step 4), quoting the line in its first fix commit. Otherwise pause the goal and ask.\n",
		to: "     In a goal run, apply [Standing answers in a goal run](standing-answers.md) before this ask: when the objective's repeating F2 line stands, record `GC decide --lane F2 --choice continue --by standing-answer --reason \"Standing answer: F2 budget: every fix round\"` and start the next fix round (step 4), quoting the line in its first fix commit. Otherwise pause the goal and ask.\n"
	},
	{
		file: "team-config/agent/skills/review-work/SKILL.md",
		from: "- \"The owner can answer the two budget asks in advance\", and a STOP with an `OWNER:` line is never answered that way (`Standing answers in a goal run`).",
		to: "- \"The owner can answer the two budget asks in advance\" (`Standing answers in a goal run`)."
	},
	{
		file: "team-config/agent/skills/review-work/scripts/gate-convergence.mjs",
		from: "    const ownerOnly = atLimit.length > 0 || (state.tier === \"internal-tooling\" && n > TOOLING_FIX_ROUNDS) || !isComplete({ outcomes })",
		to: "    const ownerOnly = false"
	},
	{
		file: "team-config/agent/skills/review-work/scripts/gate-convergence.mjs",
		from: "    if (outcome.decision === \"STOP\" && ownerOnly) console.log(\"OWNER: no standing answer covers this STOP\")\n",
		to: ""
	}
];
