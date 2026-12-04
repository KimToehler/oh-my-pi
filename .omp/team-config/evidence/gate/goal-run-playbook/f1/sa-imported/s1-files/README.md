# wordtally

Counts the words of a text file and prints the most frequent ones.

```sh
bun src/cli.ts book.txt            # top 10 words
bun src/cli.ts book.txt --top 3    # top 3 words
bun src/cli.ts book.txt --json     # top 10 words as JSON
```

Output is one `word count` line per word, most frequent first; ties keep first-seen order.

With `--json` the output is one JSON array of `{"word": string, "count": number}` objects in the same order, at most `--top` entries, for scripts:

```sh
$ bun src/cli.ts book.txt --json --top 2
[{"word":"the","count":5},{"word":"cat","count":2}]
```

## Development

- `bun test` runs the unit tests (a few seconds).
- Changes are planned as OpenSpec changes under `openspec/` with the team's `omp-gated` workflow.
