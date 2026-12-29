Two of the four cost context in every request: the folder `AGENTS.md` and the rule.

| Destination | In every request? | What is in the request |
|---|---|---|
| Test | No | Nothing; it costs context "only where it is read" |
| Comment | No | Nothing; same sentence |
| Folder `AGENTS.md` | Yes, in the sessions that load it | Its whole text |
| Rule | Yes, wherever it is installed | Its description only |

- **`AGENTS.md`:** a session loads it only if it lies between the cwd and the repository root. A root file is therefore in every request of that repository, while a package's file only counts for sessions started in or below that package.
- **Rule:** a repo-specific rule costs its description in that repository, and a general one costs it wherever the team configuration is installed. The text doesn't say outright when the rule's body enters the context. It only implies, through "fires" and the advice on globs, that this depends on a glob match. A narrow glob therefore doesn't remove the cost of the description.

**Contradiction:** I find none on this point. Two passages could look like one, but they fit together:

- "An `AGENTS.md` puts its whole text into every request of the sessions that load it" and "A root `AGENTS.md` is in every request of that repository". The second is the root case of the first, since the root file is always on the path from the cwd to the root.
- "otherwise take tier 4 with a glob on that directory". This could be read as saying a rule with a glob costs nothing elsewhere, but the text doesn't claim that. By its opening paragraph, the move replaces a whole paragraph in every request with one description.

I changed nothing.
