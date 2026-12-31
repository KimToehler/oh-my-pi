// F1 of scan-sentinel-redaction: hands-on runs of the scan, its report rows, and their check. From the repository root:
//   f1.mjs capture    run the driver of the head and of main, write one report per row below f1/
//   f1.mjs rows       refuse a missing, stale or unexpected row
//   f1.mjs openspec   run both spec validations, write f1/openspec.txt
//   f1.mjs suite      run the team-config suite once with Node 24, write f1/test-team-config.txt
//   f1.mjs check      rows, plus a green spec validation and suite
//   f1.mjs selftest   prove each refusal on a broken copy of the reports
// A report is one JSON document. Accounts, sentinels and folders are synthetic.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const HERE = import.meta.dirname;
const REPORTS = join(HERE, 'f1');
const SCRIPTS = 'team-config/agent/skills/app-qa-drivers/scripts';
const Q = `${SCRIPTS}/qa.mjs`;
const T = `${SCRIPTS}/qa.test.mjs`;
const TESTS = ['--test', '--test-reporter', 'tap', '--test-name-pattern', '^scan: ', T];

const SENTINEL = 'CANARY';
const USER = 'f1-user@example.test';
const PASSWORD = 'F1-Synthetic-Pw';
const TOKEN = 'eyJhbGciOiJIUzI1NiJ9abcd';
const CONFIG = {
  schema: 'app-qa/1',
  name: 'f1',
  desktop: { mainClass: 'org.example.f1.MainKt', launchHint: 'make run' },
  credentials: { file: 'accounts.env', accounts: { 1: { user: 'F1_LOGIN', password: 'F1_SECRET' } }, defaultAccount: '1' },
  scan: { sentinels: [SENTINEL] },
};

/** Each scenario of the spec delta (and the escaped spellings and random lines) with the committed tests that prove it. */
const SCENARIOS = {
  'One leaking file': ["a file with the account 2 password is a hit and the value is never printed", 'the foreign accounts and sentinel are hits, a value no account names is not'],
  'No credentials configured': ['without a credentials section only tokens and sentinels are hits'],
  'Short value in a binary file': ['kept: Short value in a binary file'],
  'Credentials file below a sentinel folder': ['diagnostics: Credentials file below a sentinel folder'],
  'Unreadable credentials file below a sentinel folder': ['diagnostics: Unreadable credentials file below a sentinel folder'],
  'Credentials file without a configured value below a sentinel folder': ['diagnostics: Credentials file without a configured value below a sentinel folder'],
  'Configuration without a credentials section below a sentinel folder': ['diagnostics: Configuration without a credentials section below a sentinel folder'],
  'Usage line': ['diagnostics: Usage line'],
  'Credentials in the path of an unreadable credentials file': ['diagnostics: Credentials in the path of an unreadable credentials file'],
  'Username beside a sentinel': ['diagnostics: Username beside a sentinel'],
  'Username beside a sentinel in a reported path': ['diagnostics: Username beside a sentinel in a reported path'],
  'Overlapping values in a reported path': ['diagnostics: Overlapping values in a reported path'],
  'Sentinels beside and inside a username in a reported path': ['diagnostics: Sentinels beside and inside a username in a reported path'],
  'Sentinel across the edge of a username in a reported path': ['diagnostics: Sentinel across the edge of a username in a reported path'],
  'Token that begins with a sentinel in a reported path': ['diagnostics: Token that begins with a sentinel in a reported path'],
  'Sentinel that is part of the replacement': ['diagnostics: Sentinel that is part of the replacement'],
  'Credential of another credentials file in a matching path': ['kept: Credential of another credentials file in a matching path'],
  "Sentinel only in a file's name": ["kept: Sentinel only in a file's name"],
  'Sentinel in a path that is not scanned': ['kept: Sentinel in a path that is not scanned'],
  'Negative control': [
    'diagnostics: Credentials file below a sentinel folder',
    'diagnostics: Unreadable credentials file below a sentinel folder',
    'diagnostics: Credentials file without a configured value below a sentinel folder',
    'a file with the account 2 password is a hit and the value is never printed',
    'a token without a credential is a hit',
    'a configured sentinel without a credential is a hit',
    'a username between a slash and a space is a hit',
    'a short value alone in a binary file is not a hit, a password in one is',
    'a clean file whose name holds a password is a hit, printed with the value redacted',
    "a sentinel in a matching file's name or folder is redacted (foreign)",
    'a symbolic link is not followed but reported as not scanned',
  ],
  'escaped spellings': ['escaped: Escaped spellings in a printed path'],
  'random lines': ['diagnostics: random lines'],
};

const sha = (data) => createHash('sha256').update(data).digest('hex');
const git = (...args) => {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout;
};
const cleanEnv = () => {
  const env = { ...process.env };
  delete env.NODE_ENV;
  delete env.QA_UNDER_TEST;
  return env;
};
const save = (name, report) => {
  mkdirSync(REPORTS, { recursive: true });
  writeFileSync(join(REPORTS, name), `${JSON.stringify(report, null, 2)}\n`);
};
const load = (dir, name) => JSON.parse(readFileSync(join(dir, name), 'utf8'));

/** Test name → 'pass' or 'fail' from TAP output, without the leading `scan: `. */
function results(tap) {
  const found = {};
  for (const [, not, name] of tap.matchAll(/^(not )?ok \d+ - scan: (.*)$/gm)) found[name.replaceAll('\\', '')] = not ? 'fail' : 'pass';
  return found;
}

/** The commit, the driver and the tests every row must have been captured with. */
const current = () => ({ driver: sha(readFileSync(Q)), tests: sha(readFileSync(T)) });

/** The expected runs of the three hands-on rows; ROOT stands for the temporary folder. */
const USED = 'credentials: ROOT/repo/accounts.env\n';
const REGRESSION = {
  clean: { exit: 0, stdout: '', stderr: USED },
  match: { exit: 1, stdout: 'ROOT/match/leak.log\n', stderr: USED },
  link: { exit: 2, stdout: 'scan: not scanned: ROOT/link/away\n', stderr: USED },
};
const EXPECTED = {
  'min-happy.txt': { 'head clean': { exit: 0, stdout: '', stderr: 'credentials: ROOT/[redacted]-run/accounts.env\n' } },
  'min-edge.txt': {
    'head missing credentials file': {
      exit: 2,
      stdout: '',
      stderr: 'scan: cannot read credentials file ROOT/[redacted]-run/[redacted]/[redacted]/none.env\n',
    },
  },
  'min-regression.txt': Object.fromEntries(
    ['main', 'head'].flatMap((side) => Object.entries(REGRESSION).map(([kind, run]) => [`${side} ${kind}`, run])),
  ),
};

function capture() {
  if (git('status', '--porcelain', '--', SCRIPTS)) throw new Error(`uncommitted changes below ${SCRIPTS}`);
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'qa-f1-')));
  try {
    const provenance = { head: git('rev-parse', 'HEAD').trim(), main: git('rev-parse', 'main').trim(), node: process.version, ...current() };
    const at = (...parts) => join(root, ...parts);
    for (const d of ['repo/.omp', 'home', 'clean', 'match', 'link', `${SENTINEL}-run`]) mkdirSync(at(d), { recursive: true });
    const accounts = `F1_LOGIN=${USER}\nF1_SECRET=${PASSWORD}\n`;
    writeFileSync(at('repo/.omp/app-qa.json'), JSON.stringify(CONFIG));
    writeFileSync(at('repo/accounts.env'), accounts);
    writeFileSync(at(`${SENTINEL}-run/accounts.env`), accounts);
    writeFileSync(at('clean/a.log'), 'nothing to see\n');
    writeFileSync(at('match/leak.log'), `login ${USER} ${PASSWORD} ${TOKEN}\n`);
    symlinkSync(at('clean/a.log'), at('link/away'));
    git('init', '-q', at('repo'));
    writeFileSync(at('head.mjs'), git('show', `HEAD:${Q}`));
    writeFileSync(at('main.mjs'), git('show', `main:${Q}`));

    // The copy that runs is the one that is hashed, before and after its run.
    const run = (side, args) => {
      const copy = at(`${side}.mjs`);
      const driver = sha(readFileSync(copy));
      const r = spawnSync(process.execPath, [copy, 'scan', ...args], {
        cwd: at('repo'),
        encoding: 'utf8',
        env: { PATH: process.env.PATH, HOME: at('home'), TMPDIR: root },
      });
      if (sha(readFileSync(copy)) !== driver) throw new Error('the driver copy changed during its run');
      const plain = (text) => text.replaceAll(root, 'ROOT');
      // The command names the synthetic values on purpose: it shows what the streams had to hide.
      return { driver, command: plain(`node ${copy} scan ${args.join(' ')}`), exit: r.status, stdout: plain(r.stdout), stderr: plain(r.stderr) };
    };
    const main = sha(readFileSync(at('main.mjs')));
    save('min-happy.txt', { ...provenance, runs: { 'head clean': run('head', [at('clean'), '--credentials', at(`${SENTINEL}-run/accounts.env`)]) } });
    save('min-edge.txt', {
      ...provenance,
      runs: {
        'head missing credentials file': run('head', [at('clean'), '--credentials', at(`${SENTINEL}-run`, USER, PASSWORD, 'none.env')]),
      },
    });
    const runs = {};
    for (const side of ['main', 'head']) for (const kind of Object.keys(REGRESSION)) runs[`${side} ${kind}`] = run(side, [at(kind)]);
    save('min-regression.txt', { ...provenance, mainDriver: main, runs });

    const before = {};
    for (const [kind, file] of [['RED', 'diagnostics.txt'], ['RED', 'escaped.txt'], ['baseline', 'baseline.txt']]) {
      const text = readFileSync(join(HERE, 'red', file), 'utf8');
      const [, commit, driver] = /^# tests: commit (\w+); driver sha256 (\w+)/m.exec(text);
      if (sha(git('show', `${commit}:${Q}`)) !== driver) throw new Error(`red/${file} is not from the driver of ${commit}`);
      for (const [name, result] of Object.entries(results(text))) before[name] = { kind, commit, result };
    }
    const green = spawnSync(process.execPath, TESTS, { encoding: 'utf8', env: cleanEnv(), maxBuffer: 1 << 28 });
    const after = results(green.stdout);
    save('req-scan.txt', {
      ...provenance,
      command: `env -u NODE_ENV -u QA_UNDER_TEST node ${TESTS.join(' ')}`,
      exit: green.status,
      scenarios: Object.fromEntries(
        Object.entries(SCENARIOS).map(([scenario, tests]) => [scenario, tests.map((test) => ({ test: `scan: ${test}`, before: before[test], head: after[test] }))]),
      ),
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function rows(dir) {
  const problems = [];
  const now = current();
  const read = (name) => {
    try {
      const report = load(dir, name);
      for (const key of ['driver', 'tests']) if (report[key] !== now[key]) problems.push(`${name}: captured with another ${key} file`);
      return report;
    } catch (error) {
      problems.push(`${name}: ${error.code === 'ENOENT' ? 'missing' : 'unreadable'}`);
      return null;
    }
  };
  for (const [name, expected] of Object.entries(EXPECTED)) {
    const report = read(name);
    if (!report) continue;
    const runs = report.runs ?? {};
    if (!isDeepStrictEqual(Object.keys(runs), Object.keys(expected))) problems.push(`${name}: not the expected runs`);
    for (const [label, run] of Object.entries(runs)) {
      const { exit, stdout, stderr } = run;
      if (!isDeepStrictEqual({ exit, stdout, stderr }, expected[label])) problems.push(`${name}: ${label}: unexpected exit code or stream`);
      if (label.startsWith('head')) {
        if (run.driver !== now.driver) problems.push(`${name}: ${label}: ran another driver`);
        if ([SENTINEL, USER, PASSWORD, TOKEN].some((v) => `${stdout}${stderr}`.includes(v))) problems.push(`${name}: ${label}: a value in the output`);
      } else if (run.driver !== report.mainDriver || run.driver === now.driver) problems.push(`${name}: ${label}: not the driver of main`);
    }
  }
  const scan = read('req-scan.txt');
  if (scan) {
    if (scan.exit !== 0) problems.push('req-scan.txt: the head run is not green');
    for (const [scenario, tests] of Object.entries(SCENARIOS)) {
      const listed = scan.scenarios?.[scenario] ?? [];
      if (!isDeepStrictEqual(listed.map((t) => t.test), tests.map((t) => `scan: ${t}`))) problems.push(`req-scan.txt: ${scenario}: not the expected tests`);
      for (const { test, before, head } of listed) {
        const wanted = /^scan: (diagnostics|escaped): /.test(test) ? ['RED', 'fail'] : ['baseline', 'pass'];
        if (before?.kind !== wanted[0] || before?.result !== wanted[1]) problems.push(`req-scan.txt: ${test}: no ${wanted[0]} result`);
        if (head !== 'pass') problems.push(`req-scan.txt: ${test}: not green on the head`);
      }
    }
  }
  return problems;
}

/** The content a report was captured on, as Git trees, so a later change to it makes the report stale. */
const treeOf = (path) => git('rev-parse', `HEAD:${path}`).trim();
const specTrees = () => ({ specs: treeOf('openspec/specs'), change: treeOf('openspec/changes/scan-sentinel-redaction') });

/**
 * The files by which a checkout differs from a commit: committed since, changed but not committed, or untracked. The
 * suite runs tests and code from several folders, so its report holds only while nothing but this change's own evidence
 * and change folder differs. Committed and local changes are compared apart, so one cannot hide the other. Ignored files
 * count below the folders of the suite's tests; elsewhere they are dependencies and build outputs.
 */
const OWN = ['.omp/team-config/evidence/gate/scan-sentinel-redaction', '.omp/team-config/evidence/gate/scan-sentinel-redaction.json', 'openspec/changes/scan-sentinel-redaction'];
const suiteInputsSince = (commit, repo = '.') => {
  const own = OWN.map((path) => `:!${path}`);
  const names = [
    ['diff', '--name-only', commit, 'HEAD', '--', '.'],
    ['diff', '--name-only', 'HEAD', '--', '.'],
    ['ls-files', '--others', '--exclude-standard', '--', '.'],
    ['ls-files', '--others', '--', 'team-config', 'scripts'],
  ].flatMap((args) => git('-C', repo, ...args, ...own).split('\n'));
  return [...new Set(names)].filter(Boolean);
};

function openspec() {
  if (git('status', '--porcelain', '--', 'openspec')) throw new Error('uncommitted changes below openspec');
  const runs = [['validate', 'scan-sentinel-redaction'], ['validate', '--specs']].map((args) => {
    const r = spawnSync('openspec', args, { encoding: 'utf8', env: cleanEnv() });
    return { command: `openspec ${args.join(' ')}`, exit: r.status, output: `${r.stdout}${r.stderr}`.trim().split('\n').filter((l) => !l.includes('[WARNING]')).slice(-12) };
  });
  save('openspec.txt', { head: git('rev-parse', 'HEAD').trim(), trees: specTrees(), runs });
  return runs.every((r) => r.exit === 0) ? 0 : 1;
}

function suite() {
  const head = git('rev-parse', 'HEAD').trim();
  const refuseLocal = () => {
    const files = suiteInputsSince(head);
    if (files.length) throw new Error(`the checkout is not the commit ${head}: ${files.join(', ')}`);
  };
  refuseLocal();
  const node = ['-y', '-p', 'node@24', '--'];
  const version = spawnSync('npx', [...node, 'node', '--version'], { encoding: 'utf8', env: cleanEnv() }).stdout.trim();
  const started = Date.now();
  const r = spawnSync('npx', [...node, 'bun', 'run', 'test:team-config'], { encoding: 'utf8', env: cleanEnv(), maxBuffer: 1 << 28, timeout: 30 * 60_000 });
  refuseLocal();
  const output = `${r.stdout}\n${r.stderr}`;
  writeFileSync(join(tmpdir(), 'ssr-suite.log'), output);
  save('test-team-config.txt', {
    head,
    command: 'env -u NODE_ENV -u QA_UNDER_TEST npx -y -p node@24 -- bun run test:team-config',
    node: version,
    exit: r.status,
    minutes: Math.round((Date.now() - started) / 6000) / 10,
    summary: output.split('\n').filter((l) => /^\s*\d+ (pass|fail|skip)\b|^Ran \d+ tests|^ℹ (tests|pass|fail|skipped) |^# (tests|pass|fail) /.test(l)),
    failed: output.split('\n').filter((l) => /^\(fail\)|^✖ /.test(l)).slice(0, 40),
  });
  return r.status === 0 ? 0 : 1;
}

function check(dir) {
  const problems = rows(dir);
  const get = (name) => {
    if (existsSync(join(dir, name))) return load(dir, name);
    problems.push(`${name}: missing`);
    return null;
  };
  const spec = get('openspec.txt');
  if (spec) {
    const wanted = ['openspec validate scan-sentinel-redaction', 'openspec validate --specs'];
    if (!isDeepStrictEqual(spec.runs.map((r) => r.command), wanted)) problems.push('openspec.txt: not both validations');
    if (spec.runs.some((r) => r.exit !== 0)) problems.push('openspec.txt: a validation is red');
    if (!isDeepStrictEqual(spec.trees, specTrees())) problems.push('openspec.txt: the specs or the change differ from the validated ones');
  }
  const tests = get('test-team-config.txt');
  if (tests) {
    if (tests.exit !== 0) problems.push('test-team-config.txt: the suite is red');
    if (!tests.node.startsWith('v24.')) problems.push('test-team-config.txt: not Node 24');
    if (!tests.summary.length) problems.push('test-team-config.txt: no summary');
    for (const file of suiteInputsSince(tests.head)) problems.push(`test-team-config.txt: ${file} changed since`);
  }
  return problems;
}

/** Each entry breaks one report and names the problem that `rows` or `check` must report. */
const BREAKS = [
  ...[...Object.keys(EXPECTED), 'req-scan.txt'].map((name) => [`missing ${name}`, rows, name, null, `${name}: missing`]),
  ['wrong exit code', rows, 'min-happy.txt', (r) => (r.runs['head clean'].exit = 1), 'unexpected exit code or stream'],
  ['missing diagnostic', rows, 'min-edge.txt', (r) => (r.runs['head missing credentials file'].stderr = ''), 'unexpected exit code or stream'],
  ['main and head differ', rows, 'min-regression.txt', (r) => (r.runs['main match'].stdout = ''), 'main match: unexpected exit code or stream'],
  ...[SENTINEL, USER, PASSWORD, TOKEN].map((value) => [
    `value in a stream: ${value}`, rows, 'min-happy.txt', (r) => (r.runs['head clean'].stderr += value), 'a value in the output',
  ]),
  ['missing run', rows, 'min-regression.txt', (r) => delete r.runs['main link'], 'not the expected runs'],
  ['main row from the head driver', rows, 'min-regression.txt', (r) => (r.runs['main clean'].driver = r.driver), 'not the driver of main'],
  ['another driver', rows, 'min-happy.txt', (r) => (r.driver = '0'), 'captured with another driver file'],
  ['another executed copy', rows, 'min-happy.txt', (r) => (r.runs['head clean'].driver = '0'), 'ran another driver'],
  ['other tests', rows, 'req-scan.txt', (r) => (r.tests = '0'), 'captured with another tests file'],
  ['scenario missing', rows, 'req-scan.txt', (r) => delete r.scenarios['Usage line'], 'Usage line: not the expected tests'],
  ['no RED result', rows, 'req-scan.txt', (r) => delete r.scenarios['Usage line'][0].before, 'no RED result'],
  ['RED passed', rows, 'req-scan.txt', (r) => (r.scenarios['random lines'][0].before.result = 'pass'), 'no RED result'],
  ['no baseline result', rows, 'req-scan.txt', (r) => delete r.scenarios['No credentials configured'][0].before, 'no baseline result'],
  ['not green', rows, 'req-scan.txt', (r) => (r.scenarios['Usage line'][0].head = 'fail'), 'not green on the head'],
  ['spec validation missing', check, 'openspec.txt', null, 'openspec.txt: missing'],
  ['spec validation red', check, 'openspec.txt', (r) => (r.runs[1].exit = 1), 'a validation is red'],
  ['one spec validation', check, 'openspec.txt', (r) => r.runs.pop(), 'not both validations'],
  // The report of 7a55f1aa11 predates the merge of the default branch, which changed a spec; the other reports are current.
  [
    'spec validation from before the merge', check, 'openspec.txt',
    (r) => (r.trees.specs = git('rev-parse', '7a55f1aa11:openspec/specs').trim()),
    'the specs or the change differ from the validated ones',
  ],
  ['spec validation of another change folder', check, 'openspec.txt', (r) => (r.trees.change = '0'), 'the specs or the change differ from the validated ones'],
  ['spec validation without its inputs', check, 'openspec.txt', (r) => delete r.trees, 'the specs or the change differ from the validated ones'],
  ['suite missing', check, 'test-team-config.txt', null, 'test-team-config.txt: missing'],
  ['suite red', check, 'test-team-config.txt', (r) => (r.exit = 1), 'the suite is red'],
  ['suite on another Node', check, 'test-team-config.txt', (r) => (r.node = 'v25.9.0'), 'not Node 24'],
  // 7c95053565, the child of 8262d09ab4, changed a script that the suite tests; 7a55f1aa11 is older than the present driver.
  ['suite from before a change below scripts/', check, 'test-team-config.txt', (r) => (r.head = '8262d09ab4'), 'scripts/install-team-config.ts changed since'],
  ['suite from before a change of the driver', check, 'test-team-config.txt', (r) => (r.head = '7a55f1aa11'), `${Q} changed since`],
];

/** What `suiteInputsSince` names in a small repository after each kind of difference from the commit of the report. */
function inputDifferences() {
  const file = 'scripts/tool.ts';
  const cases = [
    ['nothing changed', () => {}, []],
    ['own evidence only', (put) => put(`${OWN[0]}/f1/new.txt`, 'x'), []],
    ['untracked import', (put) => put('scripts/helper.ts', 'x'), ['scripts/helper.ts']],
    ['ignored import', (put) => put('scripts/helper.log', 'x'), ['scripts/helper.log']],
    ['local change', (put) => put(file, 'local'), [file]],
    ['local change that masks a committed one', (put, commit) => (put(file, 'committed'), commit(), put(file, 'tested')), [file]],
  ];
  return cases.map(([label, change, expected]) => {
    const repo = mkdtempSync(join(tmpdir(), 'qa-f1-repo-'));
    try {
      const put = (path, text) => {
        mkdirSync(join(repo, path, '..'), { recursive: true });
        writeFileSync(join(repo, path), text);
      };
      const commit = () => {
        git('-C', repo, 'add', '-A');
        git('-C', repo, '-c', 'user.name=f1', '-c', 'user.email=f1@example.test', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'f1');
        return git('-C', repo, 'rev-parse', 'HEAD').trim();
      };
      git('init', '-q', repo);
      put('.gitignore', '*.log\n');
      put(file, 'tested');
      const tested = commit();
      change(put, commit);
      return [label, isDeepStrictEqual(suiteInputsSince(tested, repo), expected)];
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
}

function selftest() {
  let bad = 0;
  for (const [label, ok] of inputDifferences()) {
    if (!ok) bad += 1;
    console.log(`${ok ? 'ok' : 'WRONG'} suite inputs: ${label}`);
  }
  for (const [label, verify, name, edit, problem] of BREAKS) {
    const dir = mkdtempSync(join(tmpdir(), 'qa-f1-self-'));
    try {
      cpSync(REPORTS, dir, { recursive: true });
      if (verify(dir).length) throw new Error(`the unbroken reports are refused: ${verify(dir).join('; ')}`);
      if (edit) {
        const report = load(dir, name);
        edit(report);
        writeFileSync(join(dir, name), JSON.stringify(report));
      } else rmSync(join(dir, name));
      const refused = verify(dir).some((p) => p.includes(problem));
      if (!refused) bad += 1;
      console.log(`${refused ? 'refused' : 'ACCEPTED'} ${label}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  return bad ? 1 : 0;
}

function report(problems) {
  for (const p of problems) console.log(p);
  console.log(problems.length ? `${problems.length} problems` : 'ok');
  return problems.length ? 1 : 0;
}

const COMMANDS = { capture: () => (capture(), 0), rows: () => report(rows(REPORTS)), openspec, suite, check: () => report(check(REPORTS)), selftest };
const command = COMMANDS[process.argv[2]];
if (!command) {
  console.error(`usage: f1.mjs ${Object.keys(COMMANDS).join('|')}`);
  process.exit(2);
}
process.exit(command());
