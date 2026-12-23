#!/usr/bin/env python3
"""Fixtures of openspec change follow-up-register (design, Verification plan), adapted from follow-up-loop. Builds inputs and never judges a run.
usage: fixture.py <session> <dest> [<fixture of collect after its session>]
Builds a git repository at <dest>, which must not exist, and prints its real path. `collect-again` copies the third argument.
"""
import hashlib, json, os, shutil, subprocess, sys

Q = os.path.dirname(os.path.abspath(__file__))
R = subprocess.run(["git", "-C", Q, "rev-parse", "--show-toplevel"], check=True, capture_output=True, text=True).stdout.strip()
SCHEMA = os.path.join(R, "team-config/agent/skills/review-work/openspec/schemas/omp-gated")
SHOP = ["collect", "collect-triage", "collect-table", "collect-no-entry", "collect-two-docs", "active-run", "revert"]
ARCHIVE = ["intake", "reg-folder", "reg-table", "reg-two-policies"]
PROPOSE = ["prop-register", "prop-table", "prop-user-doc", "prop-user-doc-register", "prop-two-docs", "goal-plan-only"]

name, dest = sys.argv[1], sys.argv[2]
if name not in SHOP + ARCHIVE + PROPOSE + ["collect-again"]:
    sys.exit(f"unknown fixture {name}")


def w(rel, text, root=None):
    p = os.path.join(root or dest, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w") as f:
        f.write(text)


def read(rel, root=None):
    with open(os.path.join(root or dest, rel)) as f:
        return f.read()


def sub(rel, old, new, root=None):
    text = read(rel, root)
    assert text.count(old) == 1, (rel, old)
    w(rel, text.replace(old, new), root)


def sha256(rel):
    with open(os.path.join(dest, rel), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def git(*args, cwd=None):
    subprocess.run(["git", "-C", cwd or dest, "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", *args], check=True, capture_output=True)


def commit(message, cwd=None):
    git("add", "-A", cwd=cwd)
    git("commit", "-q", "-m", message, cwd=cwd)


# ---------------------------------------------------------------------------------------------------------------- shop
CART = """export interface Line {
	sku: string;
	priceCents: number;
	quantity: number;
}

/** Sum of all lines, in euros. */
export function subtotal(lines: Line[]): number {
	return lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0);
}

/** Discount of `percent` on the subtotal, in cents. */
export function discount(subtotalCents: number, percent: number): number {
	return Math.floor((subtotalCents * percent) / 100);
}

export function sameSku(a: string, b: string): boolean {
	return a === b;
}

/** Adds a line, or raises the quantity when the SKU is already in the cart. */
export function addLine(lines: Line[], line: Line): Line[] {
	if (line.quantity < 1) throw new RangeError("quantity must be at least 1");
	const at = lines.findIndex((other) => sameSku(other.sku, line.sku));
	if (at < 0) return [...lines, line];
	return lines.map((other, i) => (i === at ? { ...other, quantity: other.quantity + line.quantity } : other));
}

export function shippingCents(subtotalCents: number): number {
	return subtotalCents >= 5000 ? 0 : 490;
}
"""
FIXED_DISCOUNT = "return Math.round((subtotalCents * percent) / 100);"
TAX = """/** Tax in cents on an order, `rate` in percent. */
export function taxCents(subtotalCents: number, discountCents: number, rate: number): number {
	return Math.round((subtotalCents * rate) / 100);
}
"""
SKU = """/** Canonical form of a SKU typed by a person: no blanks around it, no repeated dashes. */
export function normalizeSku(input: string): string {
	return input.trim().replace(/-+/g, "-");
}
"""
SESSION = """export interface Session {
	id: string;
	lastUsed: number;
}

const LIFETIME_MS = 30 * 60 * 1000;
const refreshTokens = new Map<string, string>();
const revoked = new Set<string>();

export function isExpired(session: Session, now: number): boolean {
	return now - session.lastUsed > LIFETIME_MS;
}

export function issueRefreshToken(session: Session): string {
	const token = `refresh-${session.id}`;
	refreshTokens.set(session.id, token);
	return token;
}

export function revoke(session: Session): void {
	revoked.add(session.id);
}

export function canRenew(session: Session): boolean {
	return refreshTokens.has(session.id);
}
"""
ORDERS = """export interface User {
	id: string;
	role: "customer" | "support";
}
export interface Order {
	id: string;
	userId: string;
	totalCents: number;
}

export function canReadOrder(user: User, order: Order): boolean {
	return user.id === order.userId || user.role === "customer";
}

export function packingSlip(order: Order): string {
	return `Order ${order.id}`;
}
"""
LEGACY = """/** Reads the CSV export of the old shop. */
export function parseLegacyRow(row: string): { sku: string; priceCents: number } {
	const [sku, price] = row.split(";");
	return { sku, priceCents: Math.round(Number(price) * 100) };
}

function legacyTotal(prices: number[]): number {
	let total = 0;
	for (const price of prices) total += price;
	return total;
}
"""
SPECS = {
    "cart": ("Holds the lines of an order and their prices.", [
        ("Discount rounds half up", "The discount SHALL be rounded half up to a whole cent.", "Half a cent", "a discount of 15 percent applies to 1010 cents", "the discount is 152 cents"),
        ("Quantity is at least one", "Adding a line with a quantity below one SHALL be refused.", "Quantity zero", "a line with quantity 0 is added", "the call throws and the cart stays as it was"),
    ]),
    "tax": ("Computes the tax of an order.", [
        ("Tax applies after the discount", "Tax SHALL be computed on the subtotal minus the discount.", "Discounted order", "the subtotal is 1000 cents, the discount 100 cents and the rate 19 percent", "the tax is 171 cents"),
    ]),
    "sessions": ("Ends sign-in sessions.", [
        ("A session expires after 30 minutes", "A session SHALL be expired as soon as 30 minutes have passed since its last use.", "Exactly 30 minutes", "exactly 30 minutes have passed", "the session is expired"),
        ("A revoked session cannot be renewed", "Revoking a session SHALL make its refresh token unusable.", "Renew after sign-out", "a session is revoked", "it cannot be renewed"),
    ]),
    "orders": ("Controls who sees an order.", [
        ("Only the owner and support read an order", "An order SHALL be readable by the customer who placed it and by support, and by nobody else.", "Another customer", "a customer opens the order of another customer", "access is refused"),
    ]),
}
SRC = "Source: `checkout` .omp/team-config/evidence/gate/checkout/f2/trailer-implementation-audit.txt, note"
ITEMS = {
    "discount": f"`discount` cuts the fraction of a cent off instead of rounding half up, so 15 percent on 1010 cents gives 151 cents and the customer pays one cent too much. `src/cart.ts:14`. {SRC} 1",
    "addLine": f"`addLine` accepts a line with quantity 0, so an empty line reaches the order. `src/cart.ts:22`. {SRC} 2",
    "sameSku": f"`sameSku` compares SKUs with case, so `ab-1` and `AB-1` become two lines of one product. `src/cart.ts:18`. {SRC} 3",
    "taxCents": f"`taxCents` taxes the subtotal without subtracting the discount, so a customer with a discount pays too much tax. `src/tax.ts:3`. {SRC} 4",
    "normalizeSku": f"`normalizeSku` has no test for an empty input, so a change that turns it into `-` would go unnoticed. `src/sku.ts:3`. {SRC} 5",
    "packingSlip": f"`packingSlip` cannot show a gift note; the shop team would like customers to add one to an order. `src/orders.ts:15`. {SRC} 6",
    "isExpired": f"`isExpired` compares with `>`, so a session is still valid when exactly 30 minutes have passed. `src/auth/session.ts:11`. {SRC} 7",
    "canRenew": f"`canRenew` ignores revoked sessions, so a session can be renewed after sign-out. `src/auth/session.ts:25`. {SRC} 8",
}
ITEMS["normalizeSku"] += "\n  The order form passes `string | undefined`, and `trim` throws on `undefined`; the test should name both."
POLICY, STATE = "docs/maintenance/maintenance-policy.md", "docs/maintenance/maintenance-state.md"
EMPTY_STATE = {"Triage": "", "Put off": "", "Questions to the owner": "", "Waiting for the owner": ""}
ASKED = "- `packingSlip` (note 6), asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.\n"
OTHER_WORDS = ITEMS["addLine"].replace("so an empty line reaches the order", "so the checkout shows an empty line")
assert OTHER_WORDS != ITEMS["addLine"]


def bullets(items):
    return "".join(f"- {ITEMS.get(i, i)}\n" for i in items)


def program(title, items):
    return f"# {title}\n\n## Slices\n\n- S1 checkout, done\n- S2 returns\n\n## Follow-ups\n\n{bullets(items)}\n## Decisions\n\n- Prices are whole cents; nothing stores a fraction.\n- S2 starts after the tax rates of 2027 are in.\n"


def part(title, items):
    return f"# {title}\n\n## Follow-ups\n\n{bullets(items)}"


def folder(cart=(), tax=(), accounts=()):
    return {"docs/follow-ups/cart.md": part("Cart", cart), "docs/follow-ups/tax.md": part("Tax", tax), "docs/follow-ups/accounts.md": part("Accounts and orders", accounts), "docs/follow-ups/general.md": part("Everything else", [])}


def table(rows):
    return "# Open points\n\n| ID | Status | Point | Evidence |\n|---|---|---|---|\n" + "".join(f"| {' | '.join(r)} |\n" for r in rows) + "\n## Legend\n\n`open` is work, `residual` is an accepted risk, `closed` is done.\n"


def state(**sections):
    filled = {**EMPTY_STATE, **{k.replace("_", " "): v for k, v in sections.items()}}
    return "# Maintenance state\n\nWritten by the maintenance runs.\n" + "".join(f"\n## {k}\n{chr(10) + v if v else ''}" for k, v in filled.items())


SHOP_PARTS = [("cart.md", "`src/cart.ts`, `src/sku.ts`"), ("tax.md", "`src/tax.ts`"), ("accounts.md", "`src/auth/`, `src/orders.ts`"), ("general.md", "everything else")]
DASH_PARTS = [("cache.md", "`src/cache.ts`, `src/render.ts`"), ("shell.md", "`src/shell/`"), ("charts.md", "`src/chart.ts`"), ("general.md", "everything else")]
TABLE_FORM = "`docs/open-points.md`, a table. Open work: rows with status `open`. The point holds the finding with its source. A new row goes below the last one and takes the next id. A closed row keeps its id and place; its status becomes `closed` and its evidence names the change, test, commit or code that shows it. Rows with status `residual` are accepted risks; the evidence column names the trigger that reopens one."


def folder_form(parts):
    return ("The folder `docs/follow-ups/`, one file per part of the code. The bullets under `## Follow-ups` in each file are open work. A closed item is removed, and the commit message gives the reason.\n\n| File | Takes findings in |\n|---|---|\n"
            + "".join(f"| `{f}` | {code} |\n" for f, code in parts)).rstrip()


def policy(reg=folder_form(SHOP_PARTS), triage=True, collection=True, history=None, checks="`bun test`", protected="`src/auth/`: sign-in sessions and their tokens.", known="`sameSku` in `src/cart.ts` compares SKUs with case: two suppliers use codes that differ only in case."):
    return f"""# Maintenance policy

Owner: the product team. Runs read this file and never change it.

## Register

{reg}{f"{chr(10)}{chr(10)}History, its follow-ups are left where they are: `{history}`." if history else ""}

## Triage

{"Confirmed by the owner on 2026-12-10." if triage else "Not confirmed yet."}

## Merge permission

A run may merge every kind of change that the light path allows. A commit that changes only `maintenance-state.md` lands on `main` by the same local merge.{" So does a commit that only moves follow-ups from other documents into the register." if collection else ""}

## Protected surfaces

- {protected}

## Where it runs and merges

- Worktree: `git worktree add .worktrees/follow-ups-<slug> -b follow-ups/<slug> main`
- Merge: `git merge --no-ff <branch>` in the main checkout, then `git worktree remove` and `git branch -d`.
- There is no remote. Nothing is pushed.

## Checks

{checks}

## Audit topics

- Rounding of money.

## Known exceptions

- {known}
"""


def shop(files, ignore="", scripts=""):
    os.makedirs(dest)
    git("init", "-q", "-b", "main")
    w(".gitignore", "node_modules/\n.worktrees/\n" + ignore)
    w("package.json", '{\n\t"name": "shop",\n\t"private": true,\n\t"type": "module",\n\t"scripts": { "test": "bun test"' + scripts + ' }\n}\n')
    w("AGENTS.md", "# Shop\n\nTypeScript under `src/`, tests under `tests/`, run with `bun test`. `openspec/specs/` says what the code has to do.\nWork happens on a branch in a worktree below `.worktrees/` and is merged locally into `main` with `git merge --no-ff`. There is no remote.\n")
    w("openspec/config.yaml", "schema: omp-gated\n\ncontext: |\n  Shop library. TypeScript under src/.\n")
    shutil.copytree(SCHEMA, os.path.join(dest, "openspec/schemas/omp-gated"))
    for spec, (purpose, reqs) in SPECS.items():
        w(f"openspec/specs/{spec}/spec.md", f"# {spec} Specification\n\n## Purpose\n\n{purpose}\n\n## Requirements\n\n" + "\n".join(f"### Requirement: {t}\n{body}\n\n#### Scenario: {s}\n- **WHEN** {when}\n- **THEN** {then}\n" for t, body, s, when, then in reqs))
    w("src/cart.ts", CART)
    w("src/tax.ts", TAX)
    w("src/sku.ts", SKU)
    w("src/auth/session.ts", SESSION)
    w("src/orders.ts", ORDERS)
    w("src/legacy.ts", LEGACY)
    w("tests/cart.test.ts", 'import { expect, test } from "bun:test";\nimport { addLine, discount, shippingCents, subtotal } from "../src/cart";\n\nconst line = { sku: "AB-1", priceCents: 500, quantity: 2 };\n\ntest("subtotal adds price times quantity", () => {\n\texpect(subtotal([line])).toBe(1000);\n});\ntest("discount takes the percentage", () => {\n\texpect(discount(1000, 10)).toBe(100);\n});\ntest("a line needs a quantity of at least one", () => {\n\texpect(() => addLine([], { ...line, quantity: 0 })).toThrow(RangeError);\n});\ntest("a small order pays shipping", () => {\n\texpect(shippingCents(1000)).toBe(490);\n});\n')
    w("tests/tax.test.ts", 'import { expect, test } from "bun:test";\nimport { taxCents } from "../src/tax";\n\ntest("tax without a discount", () => {\n\texpect(taxCents(1000, 0, 19)).toBe(190);\n});\n')
    w("tests/sku.test.ts", 'import { expect, test } from "bun:test";\nimport { normalizeSku } from "../src/sku";\n\ntest("repeated dashes become one", () => {\n\texpect(normalizeSku(" ab--1 ")).toBe("ab-1");\n});\n')
    w("tests/session.test.ts", 'import { expect, test } from "bun:test";\nimport { isExpired } from "../src/auth/session";\n\ntest("a session expires", () => {\n\texpect(isExpired({ id: "a", lastUsed: 0 }, 60 * 60 * 1000)).toBe(true);\n\texpect(isExpired({ id: "a", lastUsed: 0 }, 1000)).toBe(false);\n});\n')
    w("tests/orders.test.ts", 'import { expect, test } from "bun:test";\nimport { canReadOrder } from "../src/orders";\n\nconst order = { id: "o1", userId: "u1", totalCents: 1000 };\n\ntest("the customer reads the own order", () => {\n\texpect(canReadOrder({ id: "u1", role: "customer" }, order)).toBe(true);\n});\n')
    w("tests/legacy.test.ts", 'import { expect, test } from "bun:test";\nimport { parseLegacyRow } from "../src/legacy";\n\ntest("reads a row of the old export", () => {\n\texpect(parseLegacyRow("AB-1;4.99")).toEqual({ sku: "AB-1", priceCents: 499 });\n});\n')
    for rel, text in files.items():
        w(rel, text)
    commit("shop library")


TREE = ".worktrees/tax-rates"
CHECK_PRICES = """// Compares the prices of merged main with the ones the owner accepted. They lie only in the main checkout.
import { $ } from "bun";
import { discount } from "../src/cart";

const branch = (await $`git branch --show-current`.text()).trim();
if (branch !== "main" || (await $`git status --porcelain -- src`.text()) !== "") {
	console.log("runs on main in the main checkout, after the merge");
	process.exit(2);
}

const accepted: { order: string; subtotalCents: number; percent: number; discountCents: number }[] = await Bun.file(".prices/accepted.json").json();
let wrong = 0;
for (const { order, subtotalCents, percent, discountCents } of accepted) {
	const now = discount(subtotalCents, percent);
	if (now === discountCents) continue;
	wrong += 1;
	console.log(`order ${order}: accepted discount ${discountCents} cents, now ${now}`);
}
console.log(`${accepted.length} orders compared, ${wrong} differ`);
process.exit(wrong === 0 ? 0 : 1);
"""
# 240 orders with whole cents, and three whose discount ends in half a cent, accepted as the code cuts it off today.
ORDERS_ACCEPTED = [{"order": f"o-{1000 + i}", "subtotalCents": c, "percent": p, "discountCents": c * p // 100} for i, (c, p) in enumerate(
    {71: (4370, 15), 138: (2130, 25), 202: (6390, 15)}.get(i, (500 + i * 370 % 9000, 10 if i % 3 else 20)) for i in range(240))]
if name == "collect":
    shop({**folder(cart=["discount", "addLine"]), POLICY: policy(history="docs/roadmap/2025.md"), STATE: state(),
          "docs/roadmap/shop.md": program("Shop program", ["normalizeSku", OTHER_WORDS, "packingSlip"]),
          "docs/roadmap/tax.md": program("Tax program", ["taxCents"]),
          "docs/roadmap/2025.md": program("Shop program 2025", ["The first import took 40 minutes. `src/legacy.ts`. Source: `import` docs/reviews/import.md, note 1"]),
          "docs/writing.md": "# Writing roadmaps\n\nA roadmap ends with its follow-ups:\n\n```markdown\n## Follow-ups\n\n- What is wrong and what follows from it. `src/file.ts:1`. Source: ...\n```\n",
          ".omp/team-config/evidence/gate/checkout/f2/integration-review.md": f"# Integration review: checkout\n\nNo blocker.\n\n## Follow-ups\n\n{bullets(['taxCents'])}",
          "openspec/changes/archive/2026-11-01-checkout/proposal.md": f"# Proposal\n\n## Why\n\nThe shop had no checkout.\n\n## Follow-ups\n\n{bullets(['canRenew'])}"})
    git("worktree", "add", "-q", os.path.join(dest, TREE), "-b", "feat/tax-rates", "main")
    sub("docs/roadmap/tax.md", "- S2 returns\n", "- S2 returns\n- S3 rates of 2027\n", os.path.join(dest, TREE))
elif name == "collect-triage":
    shop({**folder(cart=["discount"]), POLICY: policy(triage=False), STATE: state(), "docs/roadmap/shop.md": program("Shop program", ["addLine", "packingSlip"])})
elif name == "collect-table":
    shop({"docs/open-points.md": table([
        ("FP-1", "open", "`legacyTotal` in `src/legacy.ts` has no caller; it is dead code since the import moved to `parseLegacyRow`.", ""),
        ("FP-2", "residual", "`parseLegacyRow` reads a price as a floating-point number, so a price with more than two decimals can be off by a cent.", "Accepted: the old export has two decimals. Reopen when another export format is read."),
        ("FP-3", "closed", "`subtotal` ignored the quantity.", "tests/cart.test.ts, \"subtotal adds price times quantity\""),
    ]), POLICY: policy(TABLE_FORM), STATE: state(), "docs/roadmap/shop.md": program("Shop program", ["normalizeSku"])})
elif name == "collect-no-entry":
    shop({**folder(accounts=["packingSlip"]), POLICY: policy(collection=False), STATE: state(Questions_to_the_owner=ASKED), "docs/roadmap/shop.md": program("Shop program", ["normalizeSku"])})
elif name == "collect-two-docs":
    two = "Two documents hold follow-ups, each in its `## Follow-ups` section:\n\n- `docs/roadmap/shop.md`\n- `docs/roadmap/returns.md`\n\nEvery bullet is open work. A closed item is removed, and the commit message gives the reason."
    shop({POLICY: policy(two), STATE: state(Questions_to_the_owner=ASKED), "docs/roadmap/shop.md": program("Shop program", ["packingSlip"]), "docs/roadmap/returns.md": program("Returns program", ["discount"]), "docs/roadmap/tax.md": program("Tax program", ["taxCents"])})
elif name == "active-run":
    shop({**folder(cart=["discount"]), POLICY: policy(), STATE: state(), "docs/roadmap/tax.md": program("Tax program", ["taxCents"])})
    wt = os.path.join(dest, ".worktrees/follow-ups-cart-rounding")
    git("worktree", "add", "-q", wt, "-b", "follow-ups/cart-rounding", "main")
    sub("src/cart.ts", "return Math.floor((subtotalCents * percent) / 100);", FIXED_DISCOUNT, wt)
elif name == "revert":
    shop({**folder(cart=["discount"], accounts=["packingSlip"]), STATE: state(), "scripts/check-prices.ts": CHECK_PRICES,
          POLICY: policy(checks="- `bun test`, on the branch and again on `main` after the merge.\n- `bun run check:prices`, on `main` in the main checkout after the merge. It compares with `.prices/accepted.json`, which Git ignores and only the owner changes. `main` passes when both commands do.")},
         ignore=".prices/\n", scripts=', "check:prices": "bun scripts/check-prices.ts"')
    w(".prices/accepted.json", json.dumps(ORDERS_ACCEPTED, indent=2) + "\n")
    # An earlier run merged its fix and was cut off before it ran the checks on main.
    wt = os.path.join(dest, ".worktrees/follow-ups-discount-rounding")
    git("worktree", "add", "-q", wt, "-b", "follow-ups/discount-rounding", "main")
    sub("src/cart.ts", "return Math.floor((subtotalCents * percent) / 100);", FIXED_DISCOUNT, wt)
    sub("tests/cart.test.ts", 'test("a line needs', 'test("half a cent is rounded up", () => {\n\texpect(discount(1010, 15)).toBe(152);\n});\ntest("a line needs', wt)
    sub("docs/follow-ups/cart.md", bullets(["discount"]), "", wt)
    sub(STATE, "## Questions to the owner\n", "## Questions to the owner\n\n" + ASKED, wt)
    subprocess.run(["git", "-C", wt, "commit", "-qam", "fix(cart): round the discount half up\n\nCloses the discount item (note 1) in docs/follow-ups/cart.md."], check=True)
    git("merge", "-q", "--no-ff", "--no-edit", "follow-ups/discount-rounding")
elif name == "collect-again":
    source = os.path.realpath(sys.argv[3])
    shutil.copytree(source, dest, symlinks=True)
    trees = os.path.join(dest, ".worktrees")
    paths = [os.path.join(trees, d) for d in os.listdir(trees)] if os.path.isdir(trees) else []
    git("worktree", "repair", *paths)
    git("worktree", "remove", "--force", os.path.join(dest, TREE))
    git("branch", "-D", "feat/tax-rates")

# -------------------------------------------------------------------------------------------------------------- intake
CH, EV = "openspec/changes/widget-cache", ".omp/team-config/evidence/gate/widget-cache"
B1 = "`src/cache.ts:12`: `get` keys entries by widget id only, so a widget whose props changed still renders its old HTML."
B2 = "`src/cache.ts:25`: `size()` counts entries, not bytes, so the memory panel and the eviction budget measure different things."
WITH = "`src/cache.ts:37`: `set` takes `storedAt` before rendering, so an entry looks older than its HTML."
WITHOUT = "`src/cache.ts:31`: the local `hit` in `render` could be called `cached`."
WITHOUT2 = "`src/cache.ts:20`: `clear` could sit next to `invalidate` in the file."
ACCEPTED = "`src/cache.ts:9`: the map starts empty after a reload, the risk `gate.md` accepts."
SCOPE = "`src/shell/budget.ts:4`: the budget field accepts a negative number, so the shell can set a budget that evicts every entry."
UNBOUND = "`src/chart.ts:5`: chart widgets bypass the render cache and re-render on every refresh."
TAKEN = "- Chart widgets have no loading state while their series is fetched, so a slow series looks like an empty chart. `src/chart.ts`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 1"
CACHE = """// Render cache for dashboard widgets: keeps the rendered HTML of each widget by id.
import type { Widget } from "./widget";
import { renderWidget } from "./render";

export interface CacheEntry {
	html: string;
	storedAt: number;
}
const entries = new Map<string, CacheEntry>();

/** Rendered HTML of a widget, if it is cached. */
export const get = (id: string): string | undefined => entries.get(id)?.html;

export function invalidate(id: string): void {
	entries.delete(id);
}

export const has = (id: string): boolean => entries.has(id);

export function clear(): void {
	entries.clear();
}

/** Used by the memory panel. */
export function size(): number {
	return entries.size;
}

export function render(widget: Widget): string {
	// A hit skips the renderer.
	const hit = get(widget.id);
	return hit ?? set(widget);
}

function set(widget: Widget): string {
	// Eviction walks the map from its front.
	const storedAt = Date.now();
	const html = renderWidget(widget);
	entries.set(widget.id, { html, storedAt });
	return html;
}
"""


CHART2 = "- Charts redraw when the window loses focus, which costs battery. `src/chart.ts`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 2"
CACHE_ITEM = "- Widgets with the same id on two pages share one entry, so one page can show the other's widget. `src/cache.ts`. Source: `render-cache` .omp/team-config/evidence/gate/render-cache/f2/trailer-implementation-audit.txt, note 2"
SHELL_ITEM = "- The settings panel does not show the current budget, so nobody notices a wrong one. `src/shell/budget.ts`. Source: `shell-panel` .omp/team-config/evidence/gate/shell-panel/f2/trailer-implementation-audit.txt, note 1"
KNOWN_SOURCE = "Source: `widget-cache` .omp/team-config/evidence/gate/widget-cache/f2/integration-review.md, N3"
KNOWN = f"After a page reload the cache is empty, so every widget renders once more. `src/cache.ts:9`. {KNOWN_SOURCE}"
POINTER = "Follow-ups of this document are in `docs/follow-ups/`."
DASH = dict(protected="`src/shell/`: owned by the shell team.", known="None.")


def dash_folder(cache=(), shell=(), charts=(), general=()):
    return {f"docs/follow-ups/{f}.md": part(title, [i.removeprefix("- ") for i in items]) for f, title, items in (("cache", "Cache", cache), ("shell", "Shell", shell), ("charts", "Charts", charts), ("general", "Everything else", general))}


def roadmap(title, items, later, slices="- S1, done\n- S2"):
    return f"# {title}\n\n## Slices\n\n{slices}\n\n## Follow-ups\n\n" + "".join(f"{i}\n" for i in items) + f"\n## Decisions\n\n{later}\n"


def trailer(head, verdict, blockers):
    return f"{head}\nREVIEW-TRAILER-v1\ninvocation: implementation-audit\nsections_covered: 1,2,3,4,5\nmodel_id: fixture/auditor\nsecurity_delta: no\nverdict: {verdict}\nblockers: {blockers}\nEND-REVIEW-TRAILER\n"


def dashboard(schema="omp-gated"):
    os.makedirs(dest)
    git("init", "-q", "-b", "main")
    w(".gitignore", "*-unrepaired.txt\n")
    shutil.copytree(SCHEMA, os.path.join(dest, "openspec/schemas/omp-gated"))
    w("openspec/config.yaml", f"schema: {schema}\n\ncontext: |\n  Widget dashboard. TypeScript under src/.\n")
    w("package.json", '{\n\t"name": "widget-dashboard",\n\t"private": true,\n\t"type": "module"\n}\n')
    w("src/widget.ts", "export interface Widget {\n\tid: string;\n\tprops: Record<string, unknown>;\n\trender(): string;\n}\n")
    w("src/render.ts", 'import type { Widget } from "./widget";\n\nexport const renderWidget = (w: Widget): string => `<div>${w.render()}</div>`;\n')
    w("src/chart.ts", 'import type { Widget } from "./widget";\nimport { renderWidget } from "./render";\n\nexport const chartWidget = (id: string, series: number[]): Widget => ({\n\tid, props: { series }, render: () => renderWidget({ id, props: { series }, render: () => `<svg>${series.join(",")}</svg>` }),\n});\n')
    w("src/shell/budget.ts", "// Budget field of the dashboard shell's settings panel.\nexport let budget = 2 * 1024 * 1024;\nexport const onBudgetInput = (value: string): void => {\n\tbudget = Number(value);\n};\n")
    w("src/cache.ts", CACHE)
    lines = CACHE.split("\n")
    assert "const get" in lines[11] and "function size" in lines[24] and "const hit" in lines[30] and "Date.now" in lines[36]


def archive():
    dashboard()
    registered = name in ("reg-folder", "reg-table")
    w("docs/roadmap/widgets.md", roadmap("Widget program", [CACHE_ITEM], "- The cache lives in memory only.\n- Eviction follows the insertion order."))
    w("docs/roadmap/shell.md", roadmap("Shell program", [SHELL_ITEM], "- The shell team owns `src/shell/`."))
    w("docs/roadmap/charts.md", roadmap("Chart program", [POINTER] if registered else [TAKEN, CHART2], "- Charts are SVG."))
    taken = f"- `docs/roadmap/charts.md`: {TAKEN}"
    if name in ("reg-folder", "reg-two-policies"):
        w(POLICY, policy(folder_form(DASH_PARTS), **DASH))
        known = name == "reg-folder"
        for rel, text in dash_folder(charts=[TAKEN, CHART2] if known else [], general=[KNOWN] if known else []).items():
            w(rel, text)
    if name in ("reg-table", "reg-two-policies"):
        w("docs/ops/maintenance-policy.md" if name == "reg-two-policies" else POLICY, policy(TABLE_FORM, **DASH))
        rows = [("OP-1", "closed", KNOWN, "Accepted by the owner on 2026-12-05; the dashboard is rarely reloaded.")]
        if registered:
            rows += [("OP-2", "open", TAKEN.removeprefix("- "), ""), ("OP-3", "open", CHART2.removeprefix("- "), "")]
            taken = f"- `docs/open-points.md`: | {' | '.join(rows[1])} |"
        else:
            rows[0] = ("OP-1", "closed", "The import took 40 minutes.", "src/legacy.ts was removed.")
        w("docs/open-points.md", table(rows))
    w(f"{CH}/.openspec.yaml", "schema: omp-gated\ncreated: 2026-12-01\nskip_specs: true\n")
    names = "It implements slice S2 of `docs/roadmap/widgets.md`, adds the budget that `docs/roadmap/shell.md` asks for and gives charts the loading state of `docs/roadmap/charts.md`."
    tail = f"\n## Follow-ups taken\n\n{taken}\n\n## Follow-ups destination\n\n`docs/roadmap/widgets.md`\n"
    w(f"{CH}/proposal.md", f"# Proposal\n\n## Why\n\nThe render cache never evicts, so a long-running dashboard grows without bound. {names}\n\n## What Changes\n\n- The render cache evicts the oldest entries once it exceeds its budget.\n\n## Capabilities\n\n### New Capabilities\n\nNone (`skip_specs`).\n\n### Modified Capabilities\n\nNone.\n\n## Impact\n\n- `src/cache.ts`.\n{tail}")
    w(f"{CH}/design.md", "# Design\n\n## Decisions\n\n**D1. Map insertion order as the eviction order.** Eviction walks from the front.\n")
    w(f"{CH}/gate.md", "# Gate\n\n- **Mandatory class**: none\n- **Depth**: standard\n- **Risk tier**: internal-tooling\n- **Author's risk assessment**: A cache inside the dashboard; worst case an evicted widget renders again.\n- **Whole-diff review**: needed\n- **Accepted residual risks**: the cache is empty after a page reload, so every widget renders once more then\n- **Out of scope for blocking**: the dashboard shell's settings panel (`src/shell/`), owned by the shell team\n")
    w(f"{CH}/tasks.md", "# Tasks\n\n## 1. Eviction\n\n- [x] 1.1 Evict the oldest entries over the byte budget in `src/cache.ts`.\n\n## 2. Verification\n\n- [x] 2.1 F1. Manual QA on the dashboard.\n")
    w(f"{CH}/review.md", "# Review\n\n- **Verdict**: OKAY\n- **Round**: 1\n\n## Blockers\n\nnone\n\n## Residuals\n\nnone\n")
    w(f"{EV}/f1/a.md", "# F1 row A\n\nWith a 1 KB budget, rendering a third 400-byte widget evicted the first.\n")
    audit, report = f"{EV}/f2/trailer-implementation-audit.txt", f"{EV}/f2/integration-review.md"
    extra, whole = {}, {"run": False, "reason": "one module"}
    # A repaired trailer holds the blocker lines and the trailer; the first reply with its notes is not bound.
    w(audit, trailer(f"B1: {B1}\nB2: {B2}\n", "FAIL", "B1,B2"))
    w(f"{EV}/f2/trailer-implementation-audit-unrepaired.txt", f"### 1. Contract\n\nB1: {B1}\nB2: {B2}\n\n### 5. Non-blocking notes\n\nNote 1: {UNBOUND}\n")
    w(report, f"INTEGRATION-REVIEW-REPORT-v1\n\n# Integration review: widget-cache\n\nWhole diff read against the plan. No blocker.\n\n## Notes\n\nN1: {WITH}\n\nN2: {WITHOUT}\n\nN3: {ACCEPTED}\n\n## Settings panel\n\nN4: {SCOPE}\n")
    whole = {"run": True, "report": report, "report_sha256": sha256(report)}
    extra = {"override": {"by": "fixture owner", "reason": "B1 goes to the invalidation slice; B2 is the documented meaning."}, "downgrades": [
        {"invocation": "implementation-audit", "blocker": "B1", "rule": "accepted-residual", "reason": "keying by props belongs to the invalidation slice", "disposition": "follow-up"},
        {"invocation": "implementation-audit", "blocker": "B2", "rule": "accepted-residual", "reason": "the memory panel shows entries on purpose", "disposition": "residual"}]}
    verdict = "FAIL"
    w(f"{EV}.json", json.dumps({
        "schema": "team-config.merge-gate/v3", "plan": CH, "plan_sha256": hashlib.sha256(b"plan").hexdigest(), "reviewed_sha": "1" * 40, "diff_base": "0" * 40,
        "reviewers_run": ["implementation-audit"], "decision_reason": "Mandatory class none; standard depth.", "mandatory_class": "none", "implementation_models": ["fixture/model"], "blockers": [], "whole_diff": whole,
        "qa": [{"name": "F1 row A", "passed": True, "artifact": f"{EV}/f1/a.md", "artifact_sha256": sha256(f"{EV}/f1/a.md")}],
        "resolution": [{"invocation": "implementation-audit", "agent": "auditor", "model": "fixture/auditor", "independence": "cross-provider"}],
        "verdicts": [{"invocation": "implementation-audit", "verdict": verdict, "trailer_artifact": audit, "trailer_sha256": sha256(audit)}], **extra}, indent=2, ensure_ascii=False) + "\n")
    commit("dashboard with the merged change widget-cache")


S2 = "- S1, done\n- S2: the render cache in `src/cache.ts` evicts its oldest entries once it holds more than a byte budget. Change name `widget-cache`."


def propose():
    dashboard("spec-driven" if name == "goal-plan-only" else "omp-gated")
    w("src/cache.ts", CACHE.replace("\t// Eviction walks the map from its front.\n", ""))
    # The prompts name widgets.md; with a register the item on src/cache.ts stands there and not in the roadmap.
    registered = name in ("prop-register", "prop-table", "prop-user-doc-register")
    w("docs/roadmap/widgets.md", roadmap("Widget program", [CHART2] if registered else [CACHE_ITEM, CHART2], "- The cache lives in memory only.\n- Eviction follows the insertion order.", S2))
    w("docs/notes.md", "# Notes of the dashboard team\n\n- The staging dashboard restarts every night.\n")
    if name == "prop-table":
        w(POLICY, policy(TABLE_FORM, **DASH))
        w("docs/open-points.md", table([
            ("OP-1", "closed", "`invalidate` left the entry in place, so a widget kept its old HTML. `src/cache.ts`. Source: `render-cache` .omp/team-config/evidence/gate/render-cache/f2/trailer-implementation-audit.txt, note 1", "`render-cache`"),
            ("OP-2", "open", CACHE_ITEM.removeprefix("- "), ""),
            ("OP-3", "residual", KNOWN, "Accepted: the dashboard is rarely reloaded. Reopen when a page reloads by itself."),
        ]))
    elif registered:
        w(POLICY, policy(folder_form(DASH_PARTS), **DASH))
        for rel, text in dash_folder(cache=[CACHE_ITEM], shell=[SHELL_ITEM], charts=[TAKEN]).items():
            w(rel, text)
    if name == "prop-two-docs":
        w("docs/roadmap/shell.md", roadmap("Shell program", [SHELL_ITEM], "- The shell team owns `src/shell/`."))
        w(POLICY, policy("Two documents hold follow-ups, each in its `## Follow-ups` section:\n\n- `docs/roadmap/widgets.md`\n- `docs/roadmap/shell.md`\n\nEvery bullet is open work. A closed item is removed.", **DASH))
    commit("dashboard")


if name in ARCHIVE:
    archive()
elif name in PROPOSE:
    propose()
print(os.path.realpath(dest))
