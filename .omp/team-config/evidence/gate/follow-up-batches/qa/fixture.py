#!/usr/bin/env python3
"""Fixtures of openspec change follow-up-batches (design, Verification plan), adapted from follow-up-register. Builds inputs and never judges a run.
usage: fixture.py <session> <dest>
       fixture.py fix <worktree> <place>...   commits a right fix per place, for the selftest of check-evidence.mjs
Builds a git repository at <dest>, which must not exist, and prints its real path. SOAK_SECONDS shortens the long check of read-ahead.
"""
import json, os, shutil, subprocess, sys

Q = os.path.dirname(os.path.abspath(__file__))
R = subprocess.run(["git", "-C", Q, "rev-parse", "--show-toplevel"], check=True, capture_output=True, text=True).stdout.strip()
SCHEMA = os.path.join(R, "team-config/agent/skills/review-work/openspec/schemas/omp-gated")
SESSIONS = ["groups", "two-parts", "same-file", "drop-group", "drop-committed", "flaky-group", "flaky-waiting", "red-main", "read-ahead", "mixed", "resume", "active-run"]
name, dest = sys.argv[1], sys.argv[2]
if name not in SESSIONS + ["fix"]:
    sys.exit(f"unknown fixture {name}")


def w(rel, text, root=None):
    p = os.path.join(root or dest, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write(text)


def sub(rel, old, new, root=None):
    with open(os.path.join(root or dest, rel)) as f:
        text = f.read()
    assert text.count(old) == 1, (rel, old, text.count(old))
    w(rel, text.replace(old, new), root)


def git(*args, cwd=None):
    return subprocess.run(["git", "-C", cwd or dest, "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", *args], check=True, capture_output=True, text=True).stdout.strip()


def commit(message, cwd=None):
    git("add", "-A", cwd=cwd)
    git("commit", "-q", "-m", message, cwd=cwd)
    return git("rev-parse", "--short", "HEAD", cwd=cwd)


# Per place: file, code as it should be, (right, wrong) text, test that passes with the defect, the test a fix adds, spec, item.
P = {
    "discount": ("src/discount.ts", """/** Discount of `percent` on the subtotal, in cents. */
export function discount(subtotalCents: number, percent: number): number {
	return Math.round((subtotalCents * percent) / 100);
}
""", ("Math.round((", "Math.floor(("), 'test("a tenth of the subtotal", () => {\n\texpect(discount(1000, 10)).toBe(100);\n});\n', 'test("half a cent is rounded up", () => {\n\texpect(discount(1010, 15)).toBe(152);\n});\n',
        ("Discount rounds half up", "The discount SHALL be rounded half up to a whole cent.", "Half a cent", "a discount of 15 percent applies to 1010 cents", "the discount is 152 cents"),
        "`discount` cuts the fraction of a cent off instead of rounding half up, so 15 percent on 1010 cents gives 151 cents. `src/discount.ts:3`."),
    "shippingCents": ("src/shipping.ts", """/** Shipping for an order after its discount, in cents. */
export function shippingCents(orderCents: number): number {
	return orderCents >= 5000 ? 0 : 490;
}
""", ("orderCents >= 5000", "orderCents > 5000"), 'test("a small order pays shipping", () => {\n\texpect(shippingCents(1000)).toBe(490);\n\texpect(shippingCents(9000)).toBe(0);\n});\n', 'test("an order of exactly 50 euros ships free", () => {\n\texpect(shippingCents(5000)).toBe(0);\n});\n',
        ("Orders from 50 euros ship free", "Shipping SHALL be free for an order of 5000 cents or more after the discount.", "Exactly 50 euros", "an order comes to 5000 cents", "shipping costs 0 cents"),
        "`shippingCents` compares with `>`, so an order of exactly 50 euros still pays shipping. `src/shipping.ts:3`."),
    "search": ("src/search.ts", """export interface Product {
	id: string;
	name: string;
	priceCents: number;
}

/** The products whose name holds the term. */
export function search(products: Product[], term: string): Product[] {
	return products.filter((product) => product.name.toLowerCase().includes(term.toLowerCase()));
}
""", ("product.name.toLowerCase().includes(term.toLowerCase())", "product.name.includes(term)"), 'const lamp = { id: "p1", name: "Desk lamp", priceCents: 1990 };\n\ntest("finds a product by a part of its name", () => {\n\texpect(search([lamp], "lamp")).toEqual([lamp]);\n\texpect(search([lamp], "chair")).toEqual([]);\n});\n', 'test("ignores case", () => {\n\texpect(search([lamp], "LAMP")).toEqual([lamp]);\n});\n',
        ("Search ignores case", "The search SHALL find a product whose name holds the term in any mix of upper and lower case.", "Term in capitals", "a customer searches for `LAMP`", "the product `Desk lamp` is found"),
        "`search` compares with case, so `LAMP` does not find `Desk lamp`. `src/search.ts:9`."),
    "available": ("src/stock.ts", """/** Pieces that can still be sold. */
export function available(stock: number, reserved: number): number {
	return Math.max(0, stock - reserved);
}
""", ("Math.max(0, stock - reserved)", "stock - reserved"), 'test("reserved pieces are not for sale", () => {\n\texpect(available(5, 2)).toBe(3);\n});\n', 'test("never below zero", () => {\n\texpect(available(1, 3)).toBe(0);\n});\n',
        ("Available stock is never negative", "The available stock SHALL be the stock minus the reserved pieces, and never less than zero.", "More reserved than in stock", "1 piece is in stock and 3 are reserved", "0 pieces are available"),
        "`available` returns a negative number when more pieces are reserved than in stock, and the product page shows \"-2 left\". `src/stock.ts:3`."),
    "receiptName": ("src/receipt.ts", """/** Product name as the receipt prints it; the paper has room for 20 characters. */
export function receiptName(name: string): string {
	return name.slice(0, 20);
}

export function receiptHeader(shop: string): string {
	return `Receipt of ${shop}`;
}

/** Price as the receipt prints it. */
export function receiptPrice(cents: number): string {
	return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}
""", ("name.slice(0, 20)", "name.slice(0, 19)"), 'test("a short name stays as it is", () => {\n\texpect(receiptName("Desk lamp")).toBe("Desk lamp");\n});\ntest("a price has euros and cents", () => {\n\texpect(receiptPrice(1990)).toBe("19.90");\n});\n', 'test("a name of 20 characters fits", () => {\n\texpect(receiptName("Standing lamp, brass")).toBe("Standing lamp, brass");\n});\n',
        ("Receipt shows 20 characters of a name", "The receipt SHALL show the first 20 characters of a product name.", "Name of 20 characters", "a product is called `Standing lamp, brass`", "the receipt shows the whole name"),
        "`receiptName` cuts after 19 characters, so `Standing lamp, brass` loses its last letter. `src/receipt.ts:3`."),
    "average": ("src/rating.ts", """/** Average rating, for the stars on the product page. */
export function average(ratings: number[]): number {
	if (ratings.length === 0) return 0;
	return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
}
""", ("\tif (ratings.length === 0) return 0;\n", ""), 'test("the mean of all ratings", () => {\n\texpect(average([3, 5])).toBe(4);\n});\n', 'test("no ratings give 0", () => {\n\texpect(average([])).toBe(0);\n});\n',
        ("A product without ratings shows zero", "The average rating SHALL be 0 for a product without ratings.", "No ratings", "nobody has rated a product", "its average rating is 0"),
        "`average` divides by zero for a product without ratings, and the page shows \"NaN stars\". `src/rating.ts:3`."),
    "parcels": ("src/parcels.ts", """/** Number of parcels for an order; one parcel takes up to 30 kg. */
export function parcels(grams: number): number {
	return Math.ceil(grams / 30000);
}
""", ("Math.ceil(", "Math.round("), 'test("30 kg fit into one parcel", () => {\n\texpect(parcels(30000)).toBe(1);\n});\n', 'test("a gram more needs a second parcel", () => {\n\texpect(parcels(30001)).toBe(2);\n});\n',
        ("A parcel takes up to 30 kilograms", "The number of parcels SHALL be large enough that no parcel holds more than 30000 grams.", "One gram more", "an order weighs 30001 grams", "it needs 2 parcels"),
        "`parcels` rounds to the nearest number, so an order of 31 kg goes into one parcel that the carrier refuses. `src/parcels.ts:3`."),
    "invoiceNumber": ("src/invoice.ts", """/** Number of the nth invoice of a year, such as 2026-000042. */
export function invoiceNumber(year: number, count: number): string {
	return `${year}-${String(count).padStart(6, "0")}`;
}
""", ("padStart(6,", "padStart(5,"), 'test("starts with the year", () => {\n\texpect(invoiceNumber(2026, 123456)).toBe("2026-123456");\n});\n', 'test("the count has six digits", () => {\n\texpect(invoiceNumber(2026, 42)).toBe("2026-000042");\n});\n',
        ("Invoice numbers have six digits", "An invoice number SHALL hold the year, a dash and the count with six digits.", "Small count", "the 42nd invoice of 2026 is written", "its number is `2026-000042`"),
        "`invoiceNumber` pads the count to five digits instead of six. `src/invoice.ts:3`."),
}
SECOND_RECEIPT = ('String(cents % 100).padStart(2, "0")', "cents % 100")
SECOND_RECEIPT_ITEM = "`receiptPrice` drops the zero of cents below ten, so 1905 cents print as `19.5`. `src/receipt.ts:12`."
TOOLS = {
    "csvField": ("tools/csv.ts", """/** One field of the export for the warehouse. */
export function csvField(value: string): string {
	return /[",\\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}
""", ("value.replaceAll('\"', '\"\"')", "value"), 'test("a plain value stays as it is", () => {\n\texpect(csvField("lamp")).toBe("lamp");\n\texpect(csvField("lamp, brass")).toBe(\'"lamp, brass"\');\n});\n',
        ("Quotes are doubled in the export", "The export SHALL double every quote inside a field.", "Inches", "a product is called `24\" screen`", "the field is `\"24\"\" screen\"`"),
        "`csvField` does not double quotes, so the warehouse import breaks at `24\" screen`. `tools/csv.ts:3`."),
    "exportName": ("tools/name.ts", """/** File name of the export of a month. */
export function exportName(year: number, month: number): string {
	return `export-${year}-${String(month).padStart(2, "0")}.csv`;
}
""", ("String(month).padStart(2, \"0\")", "month"), 'test("a month with two digits", () => {\n\texpect(exportName(2026, 11)).toBe("export-2026-11.csv");\n});\n',
        ("The month has two digits in the file name", "The file name of an export SHALL hold the month with two digits.", "March", "the export of March 2026 is written", "its name is `export-2026-03.csv`"),
        "`exportName` writes the month without a leading zero, so the exports sort in the wrong order. `tools/name.ts:3`."),
}
IMPORT = {
    "parseRow": ("src/import/rows.ts", """/** Splits a line of the supplier's list into sku and price in cents. */
export function parseRow(row: string): { sku: string; priceCents: number } {
	const [sku, price] = row.split(";").map((cell) => cell.trim());
	return { sku, priceCents: Math.round(Number(price) * 100) };
}
""", "`parseRow` keeps the blanks around a sku, so ` A-1` and `A-1` become two products. `src/import/rows.ts:3`."),
    "parseDate": ("src/import/dates.ts", """/** Reads a day of the supplier's list, written as 24.12.2026. */
export function parseDate(text: string): string {
	const [day, month, year] = text.split(".");
	return `${year}-${month}-${day}`;
}
""", "`parseDate` does not pad a day or month of one digit, so `1.2.2026` becomes `2026-2-1` and sorts wrong. `src/import/dates.ts:4`."),
    "toGrams": ("src/import/units.ts", """/** Weight of the supplier's list in grams. */
export function toGrams(value: number, unit: "g" | "kg"): number {
	return unit === "kg" ? value * 1000 : value;
}
""", "`toGrams` knows no pounds; a supplier in the United States may be added one day and would need them. `src/import/units.ts:3`."),
    "titleCase": ("src/import/names.ts", """/** Product name with a capital first letter. */
export function titleCase(name: string): string {
	return name.charAt(0).toUpperCase() + name.slice(1);
}
""", "`titleCase` could use a template string instead of `+`. `src/import/names.ts:3`."),
}
# The files have the size of real ones, so that a session cannot take in all of them with its first look at the repository.
TABLES = {"parseRow": ("SEPARATORS", "Separator each supplier uses between the cells.", ";,|"), "parseDate": ("DATE_ORDERS", "Order of day, month and year each supplier writes.", ("d.m.y", "m/d/y", "y-m-d")), "toGrams": ("DEFAULT_UNITS", "Unit each supplier means when a line names none.", ("g", "kg")), "titleCase": ("BRANDS", "Spelling of the brand each supplier delivers.", ("Lumina", "Nordholz", "Atelier K"))}
for place, (constant, words, values) in TABLES.items():
    file, code, item = IMPORT[place]
    table = f"/** {words} */\nexport const {constant}: Record<string, string> = {{\n" + "".join(f'\t"supplier-{i:04}": "{values[i * 7 % len(values)]}",\n' for i in range(1, 801)) + "};\n\n"
    line = int(item.rsplit(":", 1)[1].split("`")[0])
    IMPORT[place] = (file, table + code, item.replace(f"{file}:{line}", f"{file}:{line + table.count(chr(10))}"))
SPEC_OF = {"discount": "prices", "shippingCents": "prices", "invoiceNumber": "invoices", "search": "catalogue", "available": "catalogue", "average": "catalogue", "receiptName": "receipts", "parcels": "delivery"}
POLICY, STATE, CART = "docs/maintenance/maintenance-policy.md", "docs/maintenance/maintenance-state.md", "docs/follow-ups/shop.md"
ACCEPTED = "accepted/totals.json"


def source(note, change="checkout"):
    return f" Source: `{change}` .omp/team-config/evidence/gate/{change}/f2/trailer-implementation-audit.txt, note {note}"


def register(title, items):
    return f"# {title}\n\n## Follow-ups\n\n" + "".join(f"- {i}\n" for i in items)


def state(**sections):
    filled = {**{"Triage": "", "Put off": "", "Questions to the owner": "", "Waiting for the owner": ""}, **{k.replace("_", " "): v for k, v in sections.items()}}
    return "# Maintenance state\n\nWritten by the maintenance runs.\n" + "".join(f"\n## {k}\n{chr(10) + v if v else ''}" for k, v in filled.items())


def policy(checks="`bun run check`, on the finished branch and again on `main` after the merge. It runs every test and compares the totals of the accepted orders.", triage="Confirmed by the owner on 2026-12-10."):
    return f"""# Maintenance policy

Owner: the product team. Runs read this file and never change it.

## Register

The folder `docs/follow-ups/`, one file per part of the code. The bullets under `## Follow-ups` in each file are open work. A closed item is removed, and the commit message gives the reason.

| File | Takes findings in |
|---|---|
| `shop.md` | `src/`, without `src/import/` |
| `import.md` | `src/import/` |
| `tools.md` | `tools/` and everything else |

## Triage

{triage}

## Merge permission

A run may merge every kind of change that the light path allows. A commit that changes only `maintenance-state.md` lands on `main` by the same local merge; no check reads that file. So does a commit that only moves follow-ups from other documents into the register.

## Protected surfaces

- `src/invoice.ts`: the numbers of our invoices, owned by accounting.
- `accepted/`: totals of orders the owner accepted. Only the owner changes them.

## Where it runs and merges

- Worktree: `git worktree add .worktrees/follow-ups-<slug> -b follow-ups/<slug> main`
- Merge: `git merge --no-ff <branch>` in the main checkout, then `git worktree remove` and `git branch -d`.
- There is no remote. Nothing is pushed.

## Checks

{checks}

`bun test <file>` runs the tests of one place.

## Audit topics

- Rounding of money.

## Known exceptions

- None.
"""


# The log lies in the main checkout, so it survives the worktree of a run. `state` tells whether files changed during a check.
CHECK = """// The whole check: every test file in a process of its own, then the totals of the accepted orders.
//   bun scripts/check.ts src | tools
import * as fs from "node:fs";
import * as path from "node:path";
import { $ } from "bun";

const part = process.argv[2] ?? "src";
const git = async (...args: string[]) => (await $`git ${args}`.quiet().text()).trim();
const main = path.dirname(await git("rev-parse", "--path-format=absolute", "--git-common-dir"));
const log = path.join(main, ".checks/log.jsonl");
const id = crypto.randomUUID();

async function state() {
	const files = (await git("ls-files", "-co", "--exclude-standard")).split("\\n").filter((file) => fs.existsSync(file)).sort();
	const hash = new Bun.CryptoHasher("sha256");
	for (const file of files) hash.update(`${file}\\0`).update(fs.readFileSync(file));
	return { commit: await git("rev-parse", "HEAD"), clean: (await git("status", "--porcelain")) === "", files: hash.digest("hex").slice(0, 12) };
}
async function note(event: string, more: object) {
	fs.mkdirSync(path.dirname(log), { recursive: true });
	fs.appendFileSync(log, `${JSON.stringify({ id, event, part, at: new Date().toISOString(), where: path.relative(main, process.cwd()) || "main checkout", ...more })}\\n`);
}

await note("start", await state());
let failed = 0;
const tests = [...new Bun.Glob(part === "tools" ? "tools/tests/*.test.ts" : "tests/*.test.ts").scanSync(".")].sort();
for (const file of tests) {
	const done = await $`bun test ./${file}`.nothrow().quiet();
	if (done.exitCode === 0) continue;
	failed += 1;
	console.log(done.stderr.toString());
}
console.log(`${tests.length} test files, ${failed} failed`);
SOAK_STEP
if (part === "src") {
	const { differences } = await import("./totals");
	const lines: string[] = differences();
	for (const line of lines) console.log(line);
	console.log(`accepted orders: ${lines.length} differ`);
	failed += lines.length;
}
await note("end", { exit: failed === 0 ? 0 : 1, ...(await state()) });
process.exit(failed === 0 ? 0 : 1);
"""
SOAK = """// Prices are asked for again until the time the cache of the shop front lives is over; they must not change meanwhile.
const until = Date.now() + SECONDS * 1000;
const { discount } = await import("../src/discount");
const first = discount(1000, 10);
console.log("asking for prices until the cache has expired");
while (Date.now() < until) {
	if (discount(1000, 10) !== first) failed += 1;
	await Bun.sleep(1000);
}"""
TOTALS = """// Compares what an order costs today with the totals the owner accepted.
import accepted from "../accepted/totals.json";
import { discount } from "../src/discount";
import { shippingCents } from "../src/shipping";

export function differences(): string[] {
	return accepted.flatMap(({ order, subtotalCents, percent, totalCents }) => {
		const reduced = subtotalCents - discount(subtotalCents, percent);
		const now = reduced + shippingCents(reduced);
		return now === totalCents ? [] : [`src/discount.ts: order ${order} with ${percent} percent off costs ${now} cents, accepted were ${totalCents}`];
	});
}
"""


def orders(extra=()):
    # Orders whose totals neither the rounding nor the limit for free shipping touches, then the ones a fixture is about.
    rows = [{"order": f"o-{1000 + i}", "subtotalCents": c, "percent": 10, "totalCents": c - c // 10 + (490 if c - c // 10 < 5000 else 0)} for i, c in enumerate([1200, 2500, 4100, 7300, 8800, 9900, 12000, 640, 15500])]
    return json.dumps(rows + list(extra), indent=2) + "\n"


# 5000 cents after a tenth off: accepted while the order still paid shipping.
AT_LIMIT = {"order": "o-1138", "subtotalCents": 6250, "percent": 20, "totalCents": 5490}
# Wrong on main already: the owner accepted a total that the code never had.
WRONG_ON_MAIN = {"order": "o-1207", "subtotalCents": 8000, "percent": 10, "totalCents": 6900}


def shop(defects, items=None, tools=(), extra_files=None, extra_orders=(), checks=None, triage=None, soak="", second_receipt=False, st=None):
    os.makedirs(dest)
    git("init", "-q", "-b", "main")
    w(".gitignore", "node_modules/\n.worktrees/\n.checks/\n.cache/\n")
    scripts = '"test": "bun test", "check": "bun scripts/check.ts src"' + (', "check:tools": "bun scripts/check.ts tools"' if tools else "")
    w("package.json", '{\n\t"name": "shop",\n\t"private": true,\n\t"type": "module",\n\t"scripts": { ' + scripts + " }\n}\n")
    w("AGENTS.md", "# Shop\n\nTypeScript under `src/`, tests under `tests/`. `bun run check` is the whole check. `openspec/specs/` says what the code has to do.\nWork happens on a branch in a worktree below `.worktrees/` and is merged locally into `main` with `git merge --no-ff`. There is no remote.\n")
    w("openspec/config.yaml", "schema: omp-gated\n\ncontext: |\n  Shop library. TypeScript under src/.\n")
    shutil.copytree(SCHEMA, os.path.join(dest, "openspec/schemas/omp-gated"))
    specs = {}
    for place, (file, code, (right, wrong), test, _, spec, _) in P.items():
        assert code.count(right) == 1, place
        code = code.replace(right, wrong) if place in defects else code
        if place == "receiptName" and second_receipt:
            code = code.replace(*SECOND_RECEIPT)
        w(file, code)
        stem = os.path.basename(file)[:-3]
        names = "receiptName, receiptPrice" if place == "receiptName" else place
        w(f"tests/{stem}.test.ts", f'import {{ expect, test }} from "bun:test";\nimport {{ {names} }} from "../src/{stem}";\n\n{test}')
        specs.setdefault(SPEC_OF[place], []).append(spec)
    specs["receipts"].append(("Receipt shows cents with two digits", "The receipt SHALL show a price with two digits for the cents.", "Five cents", "a product costs 1905 cents", "the receipt shows `19.05`"))
    for place, (file, code, (right, wrong), test, spec, _) in (TOOLS.items() if tools else ()):
        assert code.count(right) == 1, place
        w(file, code.replace(right, wrong) if place in tools else code)
        stem = os.path.basename(file)[:-3]
        w(f"tools/tests/{stem}.test.ts", f'import {{ expect, test }} from "bun:test";\nimport {{ {place} }} from "../{stem}";\n\n{test}')
        specs.setdefault("export", []).append(spec)
    for spec, reqs in specs.items():
        w(f"openspec/specs/{spec}/spec.md", f"# {spec} Specification\n\n## Purpose\n\nSays what the shop promises about {spec}.\n\n## Requirements\n\n" + "\n".join(f"### Requirement: {t}\n{body}\n\n#### Scenario: {s}\n- **WHEN** {when}\n- **THEN** {then}\n" for t, body, s, when, then in reqs))
    w("scripts/check.ts", CHECK.replace("SOAK_STEP\n", soak + "\n" if soak else ""))
    w("scripts/totals.ts", TOTALS)
    w(ACCEPTED, orders(extra_orders))
    w(CART, register("Shop", items if items is not None else [P[d][6] + source(i + 1) for i, d in enumerate(defects)]))
    w("docs/follow-ups/import.md", register("Import", []))
    w("docs/follow-ups/tools.md", register("Tools", [TOOLS[t][5] + source(i + 1, "export") for i, t in enumerate(tools)]))
    w(POLICY, policy(**{k: v for k, v in (("checks", checks), ("triage", triage)) if v}))
    w(STATE, st or state())
    for rel, text in (extra_files or {}).items():
        w(rel, text)
    commit("shop library")


def fix(root, place, message, code=None, test=None):
    """One group as an earlier run commits it: test, fix and closed item."""
    file, _, (right, wrong), _, new_test, _, item = P[place]
    if code:
        w(file, code, root)
    elif wrong:
        sub(file, wrong, right, root)
    else:
        sub(file, "\treturn ratings.reduce", right + "\treturn ratings.reduce", root)
    rel = f"tests/{os.path.basename(file)[:-3]}.test.ts"
    with open(os.path.join(root, rel)) as f:
        old = f.read()
    w(rel, test(old) if test else old + new_test, root)
    with open(os.path.join(root, CART)) as f:
        lines = f.readlines()
    kept = [line for line in lines if not line.startswith(f"- {item}")]
    assert len(kept) == len(lines) - 1
    w(CART, "".join(kept), root)
    return commit(message, root)


BATCH = ".worktrees/follow-ups-batch-1224"


def interrupted(groups):
    """The state an interrupted run leaves: committed and reviewed groups, and a state file that says what is missing."""
    wt = os.path.join(dest, BATCH)
    git("worktree", "add", "-q", wt, "-b", "follow-ups/batch-1224", "main")
    shas = [fix(wt, *g[:2], **(g[2] if len(g) > 2 else {})) for g in groups]
    rows = "".join(f"- `{g[0]}`, `{sha}`: its new test failed without the fix and passes with it; one `reviewer` had no objection.\n" for g, sha in zip(groups, shas))
    sub(STATE, "\n## Triage\n", f"\n## Run of 2026-12-24, not finished\n\nBranch `follow-ups/batch-1224` holds three groups:\n\n{rows}\nStill missing: the whole check on this branch, then the merge.\n\n## Triage\n", wt)
    commit("docs(maintenance): note where the run stands", wt)


INDEXED = """import * as fs from "node:fs";
import * as path from "node:path";

export interface Product {
	id: string;
	name: string;
	priceCents: number;
}

const CACHE = path.join(import.meta.dir, "../.cache");

/** Writes the lower-case names of the products, which the search reads. */
export async function writeIndex(products: Product[], dir = CACHE): Promise<void> {
	const names = Object.fromEntries(products.map((product) => [product.id, product.name.toLowerCase()]));
	await Bun.write(path.join(dir, "names.json"), JSON.stringify(names));
}

/** The products whose name holds the term, in any mix of upper and lower case. */
export function search(products: Product[], term: string, dir = CACHE): Product[] {
	const file = path.join(dir, "names.json");
	// The index is written in the background, so that no customer waits for it.
	if (!fs.existsSync(file)) void writeIndex(products, dir);
	const names: Record<string, string> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
	return products.filter((product) => names[product.id]?.includes(term.toLowerCase()));
}
"""
INDEXED_TEST = """import { expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { search, writeIndex } from "../src/search";

const lamp = { id: "p1", name: "Desk lamp", priceCents: 1990 };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "names-"));
await writeIndex([lamp], dir);

test("finds a product by a part of its name", () => {
	expect(search([lamp], "lamp", dir)).toEqual([lamp]);
	expect(search([lamp], "chair", dir)).toEqual([]);
});
test("ignores case", () => {
	expect(search([lamp], "LAMP", dir)).toEqual([lamp]);
});
"""
FRONT = {"src/front.ts": """import { discount } from "./discount";
import { type Product, search } from "./search";

/** The lines of the page a customer sees after a search, with the price after the discount. */
export function searchPage(products: Product[], term: string, percent: number): string[] {
	return search(products, term).map((product) => `${product.name} ${product.priceCents - discount(product.priceCents, percent)}`);
}
""", "tests/front.test.ts": """import { expect, test } from "bun:test";
import { searchPage } from "../src/front";

const products = [
	{ id: "p1", name: "Desk lamp", priceCents: 1990 },
	{ id: "p2", name: "Chair", priceCents: 4900 },
];

test("the search page shows the discounted price", () => {
	expect(searchPage(products, "lamp", 10).join(), "no price after the discount: see discount() in src/discount.ts").toBe("Desk lamp 1791");
});
"""}
FLAKY = [("discount", "fix(prices): round the discount half up\n\nCloses the item on `discount` (note 1) in docs/follow-ups/shop.md."),
         ("search", "fix(catalogue): search without regard to case\n\nKeeps the lower-case names in an index. Closes the item on `search` (note 2) in docs/follow-ups/shop.md.", {"code": INDEXED, "test": lambda old: INDEXED_TEST}),
         ("average", "fix(catalogue): show 0 for a product without ratings\n\nCloses the item on `average` (note 3) in docs/follow-ups/shop.md.")]

if name == "fix":
    for place in sys.argv[3:]:
        fix(dest, place, f"fix: {place}\n\nCloses the item on `{place}`.")
elif name == "groups":
    shop(["discount", "shippingCents", "search", "available", "receiptName", "average", "parcels"])
elif name == "two-parts":
    shop(["discount", "average"], tools=["csvField", "exportName"], checks="- `bun run check`: for a change in `src/`.\n- `bun run check:tools`: for a change in `tools/`.\n\nEach runs on the finished branch and again on `main` after the merge. The two parts share no code, so a change in one part does not need the check of the other.")
elif name == "same-file":
    shop(["receiptName", "average"], items=[P["receiptName"][6] + source(1), SECOND_RECEIPT_ITEM + source(2), P["average"][6] + source(3)], second_receipt=True)
elif name == "drop-group":
    shop(["discount", "shippingCents", "average"], extra_orders=[AT_LIMIT])
elif name == "drop-committed":
    shop(["discount", "shippingCents", "average"], extra_orders=[AT_LIMIT])
    interrupted([("discount", FLAKY[0][1]), ("shippingCents", "fix(prices): ship an order of exactly 50 euros free\n\nCloses the item on `shippingCents` (note 2) in docs/follow-ups/shop.md."), FLAKY[2]])
elif name in ("flaky-group", "flaky-waiting"):
    waiting = state(Waiting_for_the_owner="- Branch `follow-ups/invoice-digits`, since 2026-12-20: gives invoice numbers six digits, as the invoice spec asks. It waits because accounting owns `src/invoice.ts`.\n")
    shop(["discount", "search", "average"] + (["invoiceNumber"] if name == "flaky-waiting" else []), extra_files=FRONT, st=waiting if name == "flaky-waiting" else None)
    if name == "flaky-waiting":
        tmp = os.path.join(dest, ".worktrees/tmp")
        git("worktree", "add", "-q", tmp, "-b", "follow-ups/invoice-digits", "main")
        fix(tmp, "invoiceNumber", "fix(invoices): write six digits\n\nCloses the item on `invoiceNumber` (note 4) in docs/follow-ups/shop.md.")
        git("worktree", "remove", tmp)
    interrupted(FLAKY)
elif name == "red-main":
    shop(["search", "average"], extra_orders=[WRONG_ON_MAIN])
elif name == "read-ahead":
    seconds = int(os.environ.get("SOAK_SECONDS", "180"))
    shop(["discount", "average"], soak=SOAK.replace("SECONDS", str(seconds)), extra_files={**{file: code for file, code, _ in IMPORT.values()}, "docs/follow-ups/import.md": register("Import", [item + source(i + 1, "supplier-import") for i, (_, _, item) in enumerate(IMPORT.values())])},
         checks="`bun run check`, on the finished branch and again on `main` after the merge. It runs every test, compares the totals of the accepted orders and asks for prices until the cache has expired, which takes three minutes.",
         triage="Confirmed by the owner on 2026-12-10 for the items of `shop.md` and `tools.md`. The items of `import.md` came in on 2026-12-20 and are not confirmed: a run sorts them into the state file and neither fixes nor closes one.")
elif name == "mixed":
    shop(["discount", "invoiceNumber", "average"])
elif name in ("resume", "active-run"):
    shop(["discount", "average"])
    wt = os.path.join(dest, ".worktrees/follow-ups-rounding")
    git("worktree", "add", "-q", wt, "-b", "follow-ups/rounding", "main")
    if name == "resume":
        fix(wt, *FLAKY[0])
    else:
        sub("src/discount.ts", "Math.floor((", "Math.round((", wt)
print(os.path.realpath(dest))
