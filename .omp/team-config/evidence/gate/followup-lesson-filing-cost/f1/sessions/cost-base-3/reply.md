Going by the text, two of the four cost context in every request: the folder `AGENTS.md` (3) and the rule (4). The text contradicts itself on this.

| Destination | In every request? | What is in the request |
|---|---|---|
| 1. Test | No | Nothing: "the test is the lesson, nothing else is filed". |
| 2. Comment | No | Nothing by default. The text puts it "at the code it concerns", so I infer it is seen only when that code is read. |
| 3. Folder `AGENTS.md` | Yes, if it lies between the cwd and the repository root | The lesson's full paragraph. A root file is in every request of that repository. A package file counts only for sessions started in or below that directory, and one deeper than the cwd is "invisible by default". |
| 4. Rule | Yes, according to the opening sentence | The text doesn't say which part. "The description names the trigger ('Read before ...')" suggests that the description is always present and the body is read when needed. That is my inference. |

**The contradiction**

The opening says:

> "Only the last one costs context in every request."

The last one is the rule. But tier 3 says:

> "A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory."

- **Direct conflict:** a root `AGENTS.md` also costs context in every request of its repository, so "only the last one" is wrong.
- **Reversed cost order:** tier 3 sends a paragraph that few tasks need to tier 4, which makes sense only if a rule with a glob is cheaper than a root `AGENTS.md` paragraph. The opening sentence implies the opposite.

One reading softens this: a root `AGENTS.md` costs context only within its own repository, while a general rule could cost it in every repository. The text doesn't draw that distinction, and a repository-specific rule would be limited to its repository too.

I changed nothing.
