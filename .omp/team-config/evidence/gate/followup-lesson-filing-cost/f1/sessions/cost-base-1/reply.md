Going by the text, two of the four cost context in every request: the folder `AGENTS.md` (when it is loaded) and the rule. The text contradicts itself on this.

| Destination | In every request? | What is in the request |
|---|---|---|
| 1. Test | No | Nothing: "the test is the lesson, nothing else is filed." |
| 2. Comment | No | Nothing. This follows from the opening claim; the tier's own paragraph doesn't discuss cost. |
| 3. Folder `AGENTS.md` | Yes, if it lies between the cwd and the repository root | The lesson's paragraph itself, as part of the file. A root file is in every request of that repository. A package directory's file is there only for sessions started in or below that directory, and a deeper one is "invisible by default". |
| 4. Rule | Yes, according to the opening claim | Not stated outright. "The description names the trigger ("Read before ...")" implies that the description is always visible and the body is read when needed. That is my inference. |

**The contradiction**

The opening says:

> "Only the last one costs context in every request."

The last one is tier 4, the rule. But tier 3 says:

> "A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory."

So tier 3 also costs context in every request, and "only" is wrong. The second half of that sentence also reverses the opening's cost order: it sends you from tier 3 to tier 4 to avoid the constant cost, although the opening names tier 4 as the one that has it.

Both can hold only if a rule's constant cost is its short description, while `AGENTS.md` costs its full text. The text never says that. It also doesn't say what a glob match puts in the request; it only says that a rule "fires".

I changed nothing.
