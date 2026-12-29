Two of the four cost context in every request: the folder `AGENTS.md` (3) and the rule (4). The text does contradict itself on this.

| Destination | In every request? | What is in it, by the text |
|---|---|---|
| 1. Test | No | Nothing: "the test is the lesson, nothing else is filed". |
| 2. Comment | No | Nothing. It sits at the code; that it is only seen when that code is read is my inference. |
| 3. Folder `AGENTS.md` | Yes, where it is loaded | The file itself, so your whole paragraph. A root file is in every request of that repository. A package-level file loads only when the session's cwd is in that package or below it. Any other deeper file is "invisible by default". |
| 4. Rule | Yes, by the opening sentence | The text never says which part. "The description names the trigger ("Read before ...")" implies that the description is always present and the body is read when needed. That is also my inference. |

**The contradiction**

The opening says:

> "Only the last one costs context in every request."

The last one is the rule. But tier 3 says:

> "A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory."

So tier 3 also costs context in every request, and "only" is wrong. The limit "of that repository" doesn't resolve it, because a repository-specific rule in `<repo>/.agents/rules/` is limited in the same way.

The second quote also points the opposite way on cost. It sends you from tier 3 to tier 4 to avoid the constant cost, which makes sense only if a rule costs less per request than an `AGENTS.md` paragraph. The opening presents the rule as the only one with that cost.

The reading that fits most of the text is that tiers 1 and 2 cost nothing per request, tier 3 costs the full paragraph, and tier 4 costs only the description. The file would need to say so explicitly.

I changed nothing.
