# F2 wave 1, QA row Q5: the delivery mode is fixed for a running session

Revision: b07bad7faf65c241d36528f275cd692af664ce75
Entry point: /Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call/packages/coding-agent/src/cli.ts
Scratch repository (cwd): /tmp/cdfc-f1/repo

One `--mode rpc --no-session` session per direction. Between two `get_state` calls the `--config` overlay file is
rewritten to the other `computer.documentation` value and, as a reload witness, `compaction.enabled: false`.
Overlays are watched in RPC mode (`settingsInstance.startWatching()`, src/main.ts; 500 ms poll, 200 ms debounce);
the second `get_state` runs 5 s after the edit.

## Harness (/tmp/cdfc-f1/midsession.sh)

```sh
#!/usr/bin/env bash
# usage: midsession.sh <from-mode> <to-mode>: one RPC session, overlay edited between two get_state calls
set -u
W=/Users/tim/git/oh-my-pi/.worktrees/computer-docs-first-call
CLI=$W/packages/coding-agent/src/cli.ts
S=/tmp/cdfc-f1; from=$1; to=$2; tag=mid-$from-to-$to
ov=$S/cfg/$tag.yml
printf 'computer:\n  enabled: true\n  documentation: %s\ncompaction:\n  enabled: true\n' $from > $ov
echo "overlay before:"; cat $ov
cd $S/repo
(echo '{"type":"get_state","id":"1"}'; sleep 15
 printf 'computer:\n  enabled: true\n  documentation: %s\ncompaction:\n  enabled: false\n' $to > $ov
 sleep 5; echo '{"type":"get_state","id":"2"}'; sleep 5) | timeout 45 bun $CLI --mode rpc --no-session --config $ov > $S/$tag.jsonl 2>$S/$tag.err
echo "overlay after:"; cat $ov
for id in 1 2; do
  d=$(jq -r "select(.id==\"$id\") | .data.dumpTools[] | select(.name==\"eval\") | .description" $S/$tag.jsonl)
  echo "get_state $id: autoCompactionEnabled=$(jq -r "select(.id==\"$id\") | .data.autoCompactionEnabled" $S/$tag.jsonl) eval_description_sha256=$(printf %s "$d" | shasum -a 256 | cut -c1-16) chars=${#d} first_call_listing=$(printf %s "$d" | grep -c 'help://eval/computer`$') inline_block=$(printf %s "$d" | grep -c '^<computer>$') tokens=$(jq -r "select(.id==\"$id\") | .data.contextUsage.tokens" $S/$tag.jsonl)"
done
```

## Commands

```sh
/tmp/cdfc-f1/midsession.sh inline first-call
/tmp/cdfc-f1/midsession.sh first-call inline
```

## Output (summaries recomputed from the captured RPC JSONL)

inline -> first-call:

```text
get_state 1: autoCompactionEnabled=true eval_description_sha256=5bd9a5c551d48fe9 chars=25512 first_call_listing=0 inline_block=1 tokens=29054
get_state 2: autoCompactionEnabled=false eval_description_sha256=5bd9a5c551d48fe9 chars=25512 first_call_listing=0 inline_block=1 tokens=29054
```

first-call -> inline:

```text
get_state 1: autoCompactionEnabled=true eval_description_sha256=8f6516d2ea44dd3b chars=3279 first_call_listing=1 inline_block=0 tokens=20912
get_state 2: autoCompactionEnabled=false eval_description_sha256=8f6516d2ea44dd3b chars=3279 first_call_listing=1 inline_block=0 tokens=20912
```

## Result

PASS. In both directions the overlay edit reached the running session (`autoCompactionEnabled` true -> false), while
the eval tool description stayed byte-identical (same SHA-256 prefix, same length, same listing/inline markers) and
`contextUsage.tokens` did not change. A session started with the new value gets the new mode's description: compare
f1/r1-default-inline.md (inline, 29054 tokens) with f1/r2-first-call-listing.md (first-call, 20912 tokens).
