# Spec Delta

## Purpose

Defines the CLI's JSON output mode, so scripts can read the ranked word counts without parsing text lines.

## ADDED Requirements

### Requirement: JSON output
With `--json` the CLI SHALL print one JSON array of `{"word": string, "count": number}` objects, most frequent first, with at most `--top` entries (default 10), and nothing else on stdout.

#### Scenario: Top two as JSON
- **WHEN** the user runs `wordtally book.txt --json --top 2` on a text whose most frequent words are `the` (5) and `cat` (2)
- **THEN** stdout is `[{"word":"the","count":5},{"word":"cat","count":2}]`

#### Scenario: Negative control
- **WHEN** the output lists more than `--top` entries, or a count as a string
- **THEN** that output MUST fail the requirement
