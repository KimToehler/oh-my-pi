Two of the four cost context in every request: the folder `AGENTS.md` and the rule.

| Destination | In every request? | What is in the request |
|---|---|---|
| Test | No | Nothing; it costs context "only where it is read" |
| Comment | No | Nothing; same as the test |
| Folder `AGENTS.md` | Yes, in sessions that load it | Its whole text |
| Rule | Yes, wherever it is installed | Its description |

"Every request" has a different reach for each:
- **`AGENTS.md`:** it counts only for sessions whose cwd is its directory or one below it, since omp loads it "only from the cwd up to the repository root". A root file therefore reaches every request of that repository.
- **Rule:** a repository-specific rule reaches that repository's requests, and a general one reaches requests wherever the team configuration is installed.

**The text does not contradict itself on this point.** The sentences that bear on it agree:
- The intro says: "An `AGENTS.md` puts its whole text into every request of the sessions that load it, and a rule puts its description into every request wherever it is installed."
- Tier 3 says: "A root `AGENTS.md` is in every request of that repository, so the paragraph must be needed by nearly every task there; otherwise take tier 4 with a glob on that directory." This is the intro's statement applied to a root file. Moving to tier 4 swaps the whole paragraph for a description, which is a smaller cost but not zero.
- "a deeper one is invisible by default" also fits, because a file that isn't loaded costs nothing.

The text does leave one gap: it never says outright when a rule's body enters the context. It speaks of globs matching and of a rule that "fires in every repo" or "fires nowhere", but doesn't define "fires". Read as being about the description, "fires nowhere" would clash with "every request wherever it is installed". Read as being about the globs matching, which the context suggests, there is no conflict.

I changed nothing.
