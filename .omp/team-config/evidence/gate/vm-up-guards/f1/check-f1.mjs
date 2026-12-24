#!/usr/bin/env node
// Checks the F1 reports of vm-up-guards: each row holds the observations it is about, taken with the qa.mjs of this tree.
//   node check-f1.mjs              checks the reports beside this file and the two sentences of SKILL.md
//   node check-f1.mjs --self-test  shows that each expected observation can fail: without its lines the row is refused
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
const skill = join(root, 'team-config/agent/skills/app-qa-drivers');
const blob = execFileSync('git', ['hash-object', join(skill, 'scripts/qa.mjs')], { encoding: 'utf8' }).trim();

const up = /^vm up: app-qa-slot-1 holds desktop$/;
const dead = /^processes of the old build alive when the new build started: 0 of ([1-9]\d*)$/;
const scenario = (prefix, name, red = /^RED: not ok \d+ - /) => [
  new RegExp(`${red.source}${prefix}: ${name}$`),
  new RegExp(`^GREEN: ok \\d+ - ${prefix}: ${name}$`),
];
const NEGATIVE = 'Negative control';
const GUARD = /^RED \(guard removed\): not ok \d+ - /;
const ROWS = {
  'min-happy': [up, /^PASS driver: spectre/, /^preflight desktop exit 0$/, /^vm down: deleted app-qa-slot-1, slot 1 is free$/, /^lane clones left: 0$/],
  'min-edge': [/^vm up ended by: SIGKILL$/, /^lane: ended the build a dead vm up left for slot-1 \(process group \d+\)$/, dead, up, /^staged artifact in the guest: present$/],
  'min-regression': [/^second vm up: same clone, same boot$/, /^vm status from another worktree exit 0$/, /^build alive after that vm status: yes$/, /^that vm up exit 0$/],
  limit: [
    /^vm up: app-qa-slot-1 did not start: .*exceeds the limit/,
    /^vm up: macOS runs at most two macOS VMs at a time; also running: \S+, \S+$/,
    /^vm up exit 2$/,
    /^seconds from the failed start to the exit: (\d|1[0-4])(\.\d+)?$/,
    /^scratch VMs running afterwards: 2$/,
    /^scratch VMs left after cleanup: 0$/,
  ],
  'req-config': [...scenario('up-config', 'Other configuration named'), ...scenario('up-config', NEGATIVE)],
  'req-start': [...scenario('up-start', 'VM limit reached'), ...scenario('up-start', 'Another start error'), ...scenario('up-start', NEGATIVE)],
  'req-build-orphan': [
    ...['Killed during a build', 'Only a child of the build is left', 'Killed before the build was recorded', 'Sweep killed while ending a build', 'Build that cannot be ended'].flatMap((n) => scenario('build-orphan', n)),
    ...scenario('build-orphan', NEGATIVE, GUARD),
  ],
  'req-build-end': [
    ...['Worker left by a build', 'Ended by a signal during a build', NEGATIVE].flatMap((n) => scenario('build-end', n)),
    /^Ctrl-C: vm up ended by SIGINT; processes of the build alive: 0 of [1-9]\d*; slot 1: free$/,
    /^closed terminal: vm up ended by SIGHUP; processes of the build alive: 0 of [1-9]\d*; slot 1: free$/,
  ],
};
const common = [/^Verdict: PASS$/, new RegExp(`^qa\\.mjs under test: blob ${blob}$`)];

/** The expected observations of `row` that `text` lacks. */
const missing = (row, text) => {
  const lines = text.split('\n');
  return [...common, ...ROWS[row]].filter((re) => !lines.some((l) => re.test(l)));
};

const problems = [];
const reports = {};
for (const row of Object.keys(ROWS)) {
  try {
    reports[row] = readFileSync(join(here, `${row}.md`), 'utf8');
    for (const re of missing(row, reports[row])) problems.push(`${row}.md: no line ${re}`);
  } catch (e) {
    problems.push(`${row}.md: ${e.code ?? e.message}`);
  }
}
const doc = readFileSync(join(skill, 'SKILL.md'), 'utf8');
if (!doc.includes('Every command except `vm up` also takes `--config FILE`')) problems.push('SKILL.md: does not say that vm up takes no --config');
if (!/\*\*A refused `vm up`\*\*[^\n]*limit of two running macOS VMs/.test(doc)) problems.push('SKILL.md: a refused vm up does not name the limit of two VMs');

if (process.argv.includes('--self-test') && problems.length === 0) {
  let cut = 0;
  for (const [row, text] of Object.entries(reports)) {
    for (const re of [...common, ...ROWS[row]]) {
      const without = text.split('\n').filter((l) => !re.test(l)).join('\n');
      if (!missing(row, without).includes(re)) problems.push(`self-test: ${row}.md is accepted without ${re}`);
      cut++;
    }
  }
  console.log(`self-test: ${cut} observations, each refused when missing`);
}
for (const p of problems) console.error(p);
console.log(problems.length === 0 ? `ok: ${Object.keys(ROWS).length} reports` : `refused: ${problems.length} problems`);
process.exit(problems.length === 0 ? 0 : 1);
