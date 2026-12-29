Two of the four cost context in every request: the folder `AGENTS.md` and the rule.

| Destination | In every request? | What is in the request |
|---|---|---|
| Test | No | Nothing; it costs context "only where it is read" |
| Comment | No | Nothing; same as the test |
| Folder `AGENTS.md` | Yes, in sessions that load it | Its whole text |
| Rule | Yes, wherever it is installed | Its description only |

An `AGENTS.md` is loaded only if it lies between the cwd and the repository root. A root one is therefore in every request of that repository, while one deeper than the cwd costs nothing by default. A repository-specific rule is installed in that repository, a general one in the team configuration.

**The text does not contradict itself on this point.** These are the sentences that bear on it:

- "An `AGENTS.md` puts its whole text into every request of the sessions that load it, and a rule puts its description into every request wherever it is installed."
- "A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory."

The second applies the first to the root file. Its advice to use a rule instead also fits, because only the description is then always present, not the whole paragraph.

The text does leave one thing unsaid. It speaks of globs making a rule "fire", in a repository or nowhere, but never says what firing adds to the request or when a rule's body is loaded. A reader could take "Narrowest glob that still matches where it applies" to mean that a narrow glob also saves the description's cost. The text doesn't say that: by its opening paragraph, the description is there wherever the rule is installed, whatever its glob.

I changed nothing.
