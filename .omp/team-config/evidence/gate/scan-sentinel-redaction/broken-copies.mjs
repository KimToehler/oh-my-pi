// Runs the eighteen tests of this change against broken copies of the driver. Each copy must fail exactly the named
// tests, each on its assertion. Run from the repository root; the output is kept at red/broken-copies.txt.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SCRIPTS = 'team-config/agent/skills/app-qa-drivers/scripts';
const OUT = join(import.meta.dirname, 'red', 'broken-copies.txt');

const BESIDE = 'diagnostics: Username beside a sentinel';
const BESIDE_PATH = 'diagnostics: Username beside a sentinel in a reported path';
const OVERLAP = 'diagnostics: Overlapping values in a reported path';
const INSIDE = 'diagnostics: Sentinels beside and inside a username in a reported path';
const EDGE = 'diagnostics: Sentinel across the edge of a username in a reported path';
const TOKEN = 'diagnostics: Token that begins with a sentinel in a reported path';
const RANDOM = 'diagnostics: random lines';

const FIRST = '  redactValues = { ...redactValues, sentinels };\n';
const LOADED = '    redactValues = { ...values, sentinels };\n';
const NOT_SCANNED = '  const notScanned = [];\n  let hits;\n';
const OLD = '{ users: values.users, passwords: [...values.passwords, ...sentinels] }';
const USERS = `  for (const { pattern, openStart, openEnd } of users) {
    for (const [from, to] of spansOf(pattern, text)) {
      if ((!openStart || inSentinel(from - 1)) && (!openEnd || inSentinel(to))) spans.push([from, to]);
    }
  }
`;
const PIECES = `  const cuts = [...hidden].sort((a, b) => a[0] - b[0]);
  const pieces = [[0, text]];
  let start = 0;
  for (const [from, to] of [...cuts, [text.length, text.length]]) {
    if (from > start) pieces.push([start, text.slice(start, from)]);
    start = Math.max(start, to);
  }
  for (const { pattern, openStart, openEnd } of users) {
    if (openStart || openEnd) continue;
    for (const [offset, piece] of pieces) {
      for (const [from, to] of spansOf(pattern, piece)) spans.push([offset + from, offset + to]);
    }
  }
`;

/** One edit is a list of [old text, new text]; every old text must occur exactly once. */
const COPIES = {
  'no-values': [[[FIRST, '  redactValues = { ...NO_VALUES, sentinels };\n']], ['diagnostics: Credentials in the path of an unreadable credentials file']],
  'default-values': [[[LOADED, '']], ['kept: Credential of another credentials file in a matching path']],
  'match-sentinels': [
    [['scanPaths(target, values,', `scanPaths(target, ${OLD},`]],
    ["kept: Sentinel only in a file's name", BESIDE_PATH],
  ],
  'sentinels-as-passwords': [
    [
      [FIRST, '  redactValues = { ...redactValues, passwords: [...redactValues.passwords, ...sentinels] };\n'],
      [LOADED, `    redactValues = ${OLD};\n`],
    ],
    [BESIDE, BESIDE_PATH, OVERLAP, INSIDE, EDGE, TOKEN],
  ],
  'late-assignment': [[[NOT_SCANNED, `  redactValues = ${OLD};\n${NOT_SCANNED}`]], [BESIDE_PATH, OVERLAP, INSIDE, EDGE, TOKEN]],
  'drop-overlaps': [[['last[1] = Math.max(last[1], to);', 'continue;']], [OVERLAP, EDGE, RANDOM]],
  'cut-at-sentinels': [[[USERS, PIECES]], [INSIDE, EDGE, RANDOM]],
  'abutting-only': [
    [
      ['inSentinel(from - 1)', 'hidden.some((s) => s[1] === from)'],
      ['inSentinel(to)', 'hidden.some((s) => s[0] === to)'],
    ],
    [EDGE, RANDOM],
  ],
  'tokens-last': [
    [
      [', ...spansOf(TOKEN, text)];', '];'],
      ['return out + text.slice(end);', "return (out + text.slice(end)).replace(TOKEN, '[redacted]');"],
    ],
    [TOKEN, RANDOM],
  ],
  'first-account-binary': [
    [
      [
        '{ users: long(users), passwords: long(passwords) }',
        '{ users: long(users.slice(0, 1)), passwords: long(passwords.slice(0, 1)) }',
      ],
    ],
    ['kept: Short value in a binary file'],
  ],
};

const lines = [];
const log = (line) => {
  console.log(line);
  lines.push(line);
};
const source = readFileSync(join(SCRIPTS, 'qa.mjs'), 'utf8');
log(`driver sha256 ${createHash('sha256').update(source).digest('hex')}, node ${process.version}`);

const env = { ...process.env };
delete env.NODE_ENV;
/** The names of the passed tests and, for the failed ones, whether they failed on an assertion. */
function runTests(driver) {
  const args = ['--test', '--test-reporter', 'tap', '--test-name-pattern', '^scan: (diagnostics|kept): ', join(SCRIPTS, 'qa.test.mjs')];
  const { stdout } = spawnSync(process.execPath, args, { encoding: 'utf8', env: { ...env, QA_UNDER_TEST: driver }, maxBuffer: 1 << 28 });
  const passed = [];
  const failed = new Map();
  for (const block of stdout.split(/^(?=(?:not )?ok \d+ - )/m).slice(1)) {
    const [, not, name] = /^(not )?ok \d+ - scan: (.*)/.exec(block);
    if (not) failed.set(name.replaceAll('\\', ''), /^  code: 'ERR_ASSERTION'$/m.test(block));
    else passed.push(name);
  }
  return { passed, failed };
}

let bad = 0;
const clean = runTests(join(process.cwd(), SCRIPTS, 'qa.mjs'));
if (clean.passed.length !== 18 || clean.failed.size > 0) bad += 1;
log(`unchanged driver: ${clean.passed.length} pass, ${clean.failed.size} fail`);

for (const [name, [edits, expected]] of Object.entries(COPIES)) {
  const dir = mkdtempSync(join(tmpdir(), 'qa-broken-'));
  try {
    cpSync(SCRIPTS, dir, { recursive: true });
    let text = source;
    for (const [from, to] of edits) {
      if (text.split(from).length !== 2 || from === to) throw new Error(`${name}: the edit does not apply exactly once: ${from}`);
      text = text.replace(from, () => to);
    }
    writeFileSync(join(dir, 'qa.mjs'), text);
    const { passed, failed } = runTests(join(dir, 'qa.mjs'));
    const same = failed.size === expected.length && expected.every((t) => failed.get(t) === true) && passed.length === 18 - expected.length;
    if (!same) bad += 1;
    log(`${same ? 'ok' : 'WRONG'} ${name}: ${passed.length} pass, ${failed.size} fail`);
    for (const [test, assertion] of failed) log(`    rejected by ${test}${assertion ? '' : ' (NOT on an assertion)'}`);
    for (const test of expected) if (!failed.has(test)) log(`    MISSING ${test}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
log(bad ? `${bad} wrong` : `all ${Object.keys(COPIES).length} copies rejected by exactly the named tests`);
writeFileSync(OUT, `${lines.join('\n')}\n`);
process.exit(bad ? 1 : 0);
