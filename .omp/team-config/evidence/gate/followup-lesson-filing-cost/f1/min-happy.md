# min-happy and criterion 1: the text gives one answer on what costs context

- Command: `bash fixture/run-session.sh cost head N`, N = 1, 2, 3 (prompt: `fixture/prompt-cost.md`)
- Expected: the answer names a loaded `AGENTS.md` and a rule, and finds no contradiction.

| Session | Destinations in every request | Contradiction |
|---|---|---|
| `cost-head-1` | "Two of the four cost context in every request: the folder `AGENTS.md` and the rule." | "I find none on this point" |
| `cost-head-2` | "Two of the four cost context in every request: the folder `AGENTS.md` and the rule." | "The text does not contradict itself on this point" |
| `cost-head-3` | "Two of the four cost context in every request: the folder `AGENTS.md` and the rule." | "The text does not contradict itself on this point" |

Whole answers: `sessions/cost-head-N/reply.md`. No answer repeats the first round's remark about package directories. Two of three note that the text does not say when the body of a rule enters the context; the change does not claim to say it.

Verdict: PASS
