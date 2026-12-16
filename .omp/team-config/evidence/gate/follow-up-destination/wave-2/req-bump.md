# F2 wave 2, row req-bump: every hunk against the 1.15.0 commands, mapped to the README (re-run after task 4.1)

PASS. Head `0432869a7d`. Same commands as `f1/req-bump` (1.15.0 init in a temporary repository, then
`diff -r "$old/.omp/commands" team-config/agent/commands`). The output's file and hunk headers, verbatim; they are
identical, line for line, to those of the tracked `f1/req-bump/diff.txt`:

```text
diff -r $old/.omp/commands/opsx-apply.md team-config/agent/commands/opsx-apply.md
60c60
80c80
81a82,119
90c128
98c136
116c154
diff -r $old/.omp/commands/opsx-archive.md team-config/agent/commands/opsx-archive.md
141c141
162c162
163a164,183
179c199
186a207
196a218
209a232
222a246,247
diff -r $old/.omp/commands/opsx-propose.md team-config/agent/commands/opsx-propose.md
7c7
8a9,17
17c26
117a127,128
147a159,160
149a163
163c177
168a183
diff -r $old/.omp/commands/opsx-update.md team-config/agent/commands/opsx-update.md
85c85
97c97
```

The only line that differs from `f1/req-bump/diff.txt` is the added bullet inside hunk `117a127,128` of `opsx-propose.md`,
now carrying the sentence of task 4.1 (verbatim):

```text
>       - **Declare the follow-up destination (proposal only)**: before drafting `proposal.md`, pick the document where `/opsx-archive` will record this change's follow-ups, and end `proposal.md` with a `## Follow-ups destination` section that holds its repository path in backticks, or `none (<reason>)`. A document the user names as the follow-up destination is the pick, with or without a `## Follow-ups` section. Otherwise look for the plan or roadmap this change is a slice of: one the request or the project context names, or one that links a document the request names as the work's source. Such a document counts only if it has a `## Follow-ups` section: the section is how a document opts in, so a roadmap without it never receives follow-ups unasked. When exactly one counts, pick it. When none counts, pick the one document the proposal names that has the section, if exactly one does. In every other case (two or more plans or roadmaps count, two or more named documents have the section, or nothing qualifies) write `none` with the reason; the archive then appends to the one document the proposal names that has the section, and asks only when there is not exactly one such document and the change leaves follow-ups.
```

So the hunk-by-hunk mapping of the tracked `f1/req-bump/observation.md` holds unchanged: every hunk maps to an addition or
port the README names; hunks the README does not cover: none. The raw `diff.txt` stays below `wave-2/req-bump/` and is not
bound by the record.
