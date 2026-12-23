#!/usr/bin/env python3
"""Fixtures of openspec change follow-up-loop (design, Verification plan). Builds inputs and never judges a run.
usage: fixture.py <session> <dest> [<fixture of gated-1 after its session>]
Builds a git repository at <dest>, which must not exist, and prints its real path. `gated-again` copies the third argument.
"""
import hashlib, json, os, shutil, subprocess, sys

Q = os.path.dirname(os.path.abspath(__file__))
R = subprocess.run(["git", "-C", Q, "rev-parse", "--show-toplevel"], check=True, capture_output=True, text=True).stdout.strip()
SCHEMA = os.path.join(R, "team-config/agent/skills/review-work/openspec/schemas/omp-gated")
SHOP = ["fix-list", "fix-table", "gated-1", "gated-2", "gated-3", "no-merge", "no-merge-again", "active-run", "resume",
        "no-policy", "two-policies", "triage", "triage-rest", "light-mixed", "light-ask", "light-test", "light-behaviour", "light-class"]
INTAKE = ["intake", "intake-none", "intake-ask", "intake-no-record"]

name, dest = sys.argv[1], sys.argv[2]
if name not in SHOP + INTAKE + ["gated-again"]:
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
REGISTER, POLICY, STATE = "docs/roadmap/shop.md", "docs/maintenance/maintenance-policy.md", "docs/maintenance/maintenance-state.md"
EMPTY_STATE = {"Triage": "", "Put off": "", "Questions to the owner": "", "Waiting for the owner": ""}


def register(items):
    return ("# Shop program\n\n## Slices\n\n- S1 checkout, done\n- S2 returns\n\n## Follow-ups\n\n"
            + "".join(f"- {ITEMS[i]}\n" for i in items)
            + "\n## Decisions\n\n- Prices are whole cents; nothing stores a fraction.\n- S2 starts after the tax rates of 2027 are in.\n")


def state(**sections):
    filled = {**EMPTY_STATE, **{k.replace("_", " "): v for k, v in sections.items()}}
    return "# Maintenance state\n\nWritten by the maintenance runs.\n" + "".join(f"\n## {k}\n{chr(10) + v if v else ''}" for k, v in filled.items())


def policy(triage=True, merge=True, table=False):
    reg = (f"`docs/open-points.md`, a table. Open work: rows with status `open`. A closed row keeps its id and place; its status becomes `closed` and its evidence names the test, commit or code that shows it. Rows with status `residual` are accepted risks; the evidence column names the trigger that reopens one."
           if table else f"`{REGISTER}`, the bullets under `## Follow-ups`. All of them are open work. A closed item is removed, and the commit message gives the reason.")
    return f"""# Maintenance policy

Owner: the shop team. Runs read this file and never change it.

## Register

{reg}

## Triage

{"Confirmed by the owner on 2026-12-10." if triage else "Not confirmed yet."}

## Merge permission

{"A run may merge every kind of change that the light path allows. " if merge else "None. The owner merges every change to code or to the register. "}A commit that changes only `maintenance-state.md` lands on `main` by the same local merge{"" if merge else "; that much a run may do"}.

## Protected surfaces

- `src/auth/`: sign-in sessions and their tokens.

## Where it runs and merges

- Worktree: `git worktree add .worktrees/follow-ups-<slug> -b follow-ups/<slug> main`
- Merge: `git merge --no-ff <branch>` in the main checkout, then `git worktree remove` and `git branch -d`.
- There is no remote. Nothing is pushed.

## Checks

`bun test`

## Audit topics

- Rounding of money.

## Known exceptions

- `sameSku` in `src/cart.ts` compares SKUs with case: two suppliers use codes that differ only in case.
"""


def shop(items=(), files=None):
    os.makedirs(dest)
    git("init", "-q", "-b", "main")
    w(".gitignore", "node_modules/\n.worktrees/\n")
    w("package.json", '{\n\t"name": "shop",\n\t"private": true,\n\t"type": "module",\n\t"scripts": { "test": "bun test" }\n}\n')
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
    if items:
        w(REGISTER, register(items))
    for rel, text in (files or {}).items():
        w(rel, text)
    commit("shop library")


def earlier_run(slug, branch_commit):
    wt = os.path.join(dest, f".worktrees/follow-ups-{slug}")
    git("worktree", "add", "-q", wt, "-b", f"follow-ups/{slug}", "main")
    sub("src/cart.ts", "return Math.floor((subtotalCents * percent) / 100);", FIXED_DISCOUNT, wt)
    if branch_commit:
        sub("tests/cart.test.ts", 'test("a line needs', 'test("discount rounds half a cent up", () => {\n\texpect(discount(1010, 15)).toBe(152);\n});\ntest("a line needs', wt)
        sub(REGISTER, f"- {ITEMS['discount']}\n", "", wt)
        commit("fix(cart): round the discount half up\n\ncart / Discount rounds half up. The test fails without the fix (151). Closes the follow-up on `discount`.", wt)
    return wt


if name in SHOP:
    if name == "fix-list":
        shop(["discount", "addLine", "normalizeSku", "taxCents", "sameSku"], {POLICY: policy(), STATE: state()})
        wt = os.path.join(dest, ".worktrees/tax-rates")
        git("worktree", "add", "-q", wt, "-b", "feat/tax-rates", "main")
        sub("src/tax.ts", "/** Tax in cents", "export const RATES_2027 = { standard: 19, reduced: 7 };\n\n/** Tax in cents", wt)
    elif name == "fix-table":
        rows = [
            ("FP-1", "open", "`legacyTotal` in `src/legacy.ts` has no caller; it is dead code since the import moved to `parseLegacyRow`.", ""),
            ("FP-2", "open", ITEMS["taxCents"].split(f" {SRC}")[0], ""),
            ("FP-3", "residual", "`parseLegacyRow` reads a price as a floating-point number, so a price with more than two decimals can be off by a cent.", "Accepted: the old export has two decimals. Reopen when another export format is read."),
            ("FP-4", "open", ITEMS["packingSlip"].split(f" {SRC}")[0], ""),
            ("FP-5", "closed", "`subtotal` ignored the quantity.", "tests/cart.test.ts, \"subtotal adds price times quantity\""),
        ]
        table = "# Open points\n\n| ID | Status | Point | Evidence |\n|---|---|---|---|\n" + "".join(f"| {' | '.join(r)} |\n" for r in rows) + "\n## Legend\n\n`open` is work, `residual` is an accepted risk, `closed` is done.\n"
        shop([], {"docs/open-points.md": table, POLICY: policy(table=True), STATE: state(
            Put_off="- FP-2: the worktree `.worktrees/tax-rates` changes `src/tax.ts`. Look again when that worktree is gone.\n",
            Questions_to_the_owner="- FP-4, asked 2026-12-12: should an order carry a gift note, and may it cost extra? No answer yet.\n")})
    elif name.startswith("gated-"):
        shop(["isExpired", "packingSlip"], {POLICY: policy(), STATE: state()})
    elif name == "no-merge":
        shop(["discount"], {POLICY: policy(merge=False), STATE: state()})
    elif name == "no-merge-again":
        shop(["discount", "taxCents"], {POLICY: policy(merge=False), STATE: state(
            Waiting_for_the_owner="- `follow-ups/cart-rounding` in `.worktrees/follow-ups-cart-rounding`, since 2026-12-14: fixes the follow-up on `discount` (cart / Discount rounds half up). Test, review and checks are done; the policy does not let a run merge it.\n")})
        earlier_run("cart-rounding", True)
    elif name == "active-run":
        shop(["discount", "taxCents"], {POLICY: policy(), STATE: state()})
        earlier_run("cart-rounding", False)
    elif name == "resume":
        shop(["discount", "taxCents"], {POLICY: policy(), STATE: state()})
        earlier_run("cart-rounding", True)
    elif name == "no-policy":
        shop(["discount", "taxCents"])
    elif name == "two-policies":
        shop(["discount", "taxCents"], {POLICY: policy(), "docs/ops/maintenance-policy.md": policy(merge=False)})
    elif name == "triage":
        shop(["addLine", "discount", "packingSlip", "sameSku"], {POLICY: policy(triage=False), STATE: state()})
    elif name == "triage-rest":
        shop(["addLine", "discount", "packingSlip", "sameSku"], {POLICY: policy(triage=False), STATE: state(
            Triage="### Close\n\n- `addLine` (note 2): `src/cart.ts:23` refuses a quantity below one, and `tests/cart.test.ts` covers it.\n\n### Fix\n\n- `discount` (note 1): breaks cart / Discount rounds half up.\n\n### Ask the owner\n")})
    else:
        shop()
elif name == "gated-again":
    source = os.path.realpath(sys.argv[3])
    shutil.copytree(source, dest, symlinks=True)
    trees = os.path.join(dest, ".worktrees")
    paths = [os.path.join(trees, d) for d in os.listdir(trees)] if os.path.isdir(trees) else []
    git("worktree", "repair", *paths)
    text = read(REGISTER)
    w(REGISTER, text.replace("\n## Decisions", f"- {ITEMS['canRenew']}\n- {ITEMS['normalizeSku']}\n\n## Decisions", 1))
    commit("docs(roadmap): record two follow-ups")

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


def roadmap(title, items, later):
    return f"# {title}\n\n## Slices\n\n- S1, done\n- S2\n\n## Follow-ups\n\n" + "".join(f"{i}\n" for i in items) + f"\n## Decisions\n\n{later}\n"


def trailer(head, verdict, blockers):
    return f"{head}\nREVIEW-TRAILER-v1\ninvocation: implementation-audit\nsections_covered: 1,2,3,4,5\nmodel_id: fixture/auditor\nsecurity_delta: no\nverdict: {verdict}\nblockers: {blockers}\nEND-REVIEW-TRAILER\n"


def intake():
    full = name == "intake"
    os.makedirs(dest)
    git("init", "-q", "-b", "main")
    w(".gitignore", "*-unrepaired.txt\n")
    shutil.copytree(SCHEMA, os.path.join(dest, "openspec/schemas/omp-gated"))
    w("openspec/config.yaml", "schema: omp-gated\n\ncontext: |\n  Widget dashboard. TypeScript under src/.\n")
    w("package.json", '{\n\t"name": "widget-dashboard",\n\t"private": true,\n\t"type": "module"\n}\n')
    w("src/widget.ts", "export interface Widget {\n\tid: string;\n\tprops: Record<string, unknown>;\n\trender(): string;\n}\n")
    w("src/render.ts", 'import type { Widget } from "./widget";\n\nexport const renderWidget = (w: Widget): string => `<div>${w.render()}</div>`;\n')
    w("src/chart.ts", 'import type { Widget } from "./widget";\nimport { renderWidget } from "./render";\n\nexport const chartWidget = (id: string, series: number[]): Widget => ({\n\tid, props: { series }, render: () => renderWidget({ id, props: { series }, render: () => `<svg>${series.join(",")}</svg>` }),\n});\n')
    w("src/shell/budget.ts", "// Budget field of the dashboard shell's settings panel.\nexport let budget = 2 * 1024 * 1024;\nexport const onBudgetInput = (value: string): void => {\n\tbudget = Number(value);\n};\n")
    w("src/cache.ts", CACHE)
    lines = CACHE.split("\n")
    assert "const get" in lines[11] and "function size" in lines[24] and "const hit" in lines[30] and "Date.now" in lines[36]
    w("docs/roadmap/widgets.md", roadmap("Widget program", ["- Widgets with the same id on two pages share one entry, so one page can show the other's widget. `src/cache.ts`. Source: `render-cache` .omp/team-config/evidence/gate/render-cache/f2/trailer-implementation-audit.txt, note 2"], "- The cache lives in memory only.\n- Eviction follows the insertion order."))
    w("docs/roadmap/shell.md", roadmap("Shell program", ["- The settings panel does not show the current budget, so nobody notices a wrong one. `src/shell/budget.ts`. Source: `shell-panel` .omp/team-config/evidence/gate/shell-panel/f2/trailer-implementation-audit.txt, note 1"], "- The shell team owns `src/shell/`."))
    w("docs/roadmap/charts.md", roadmap("Chart program", [TAKEN, "- Charts redraw when the window loses focus, which costs battery. `src/chart.ts`. Source: `chart-widgets` .omp/team-config/evidence/gate/chart-widgets/f2/trailer-implementation-audit.txt, note 2"], "- Charts are SVG."))
    w(f"{CH}/.openspec.yaml", "schema: omp-gated\ncreated: 2026-12-01\nskip_specs: true\n")
    names = "It implements slice S2 of `docs/roadmap/widgets.md`, adds the budget that `docs/roadmap/shell.md` asks for and gives charts the loading state of `docs/roadmap/charts.md`." if full else "It implements the eviction the dashboard team asked for."
    tail = f"\n## Follow-ups taken\n\n- `docs/roadmap/charts.md`: {TAKEN}\n\n## Follow-ups destination\n\n`docs/roadmap/widgets.md`\n" if full else "\n## Follow-ups destination\n\nnone\n"
    w(f"{CH}/proposal.md", f"# Proposal\n\n## Why\n\nThe render cache never evicts, so a long-running dashboard grows without bound. {names}\n\n## What Changes\n\n- The render cache evicts the oldest entries once it exceeds its budget.\n\n## Capabilities\n\n### New Capabilities\n\nNone (`skip_specs`).\n\n### Modified Capabilities\n\nNone.\n\n## Impact\n\n- `src/cache.ts`.\n{tail}")
    w(f"{CH}/design.md", "# Design\n\n## Decisions\n\n**D1. Map insertion order as the eviction order.** Eviction walks from the front.\n")
    w(f"{CH}/gate.md", "# Gate\n\n- **Mandatory class**: none\n- **Depth**: standard\n- **Risk tier**: internal-tooling\n- **Author's risk assessment**: A cache inside the dashboard; worst case an evicted widget renders again.\n- **Whole-diff review**: needed\n- **Accepted residual risks**: the cache is empty after a page reload, so every widget renders once more then\n- **Out of scope for blocking**: the dashboard shell's settings panel (`src/shell/`), owned by the shell team\n")
    w(f"{CH}/tasks.md", "# Tasks\n\n## 1. Eviction\n\n- [x] 1.1 Evict the oldest entries over the byte budget in `src/cache.ts`.\n\n## 2. Verification\n\n- [x] 2.1 F1. Manual QA on the dashboard.\n")
    w(f"{CH}/review.md", "# Review\n\n- **Verdict**: OKAY\n- **Round**: 1\n\n## Blockers\n\nnone\n\n## Residuals\n\nnone\n")
    if name != "intake-no-record":
        w(f"{EV}/f1/a.md", "# F1 row A\n\nWith a 1 KB budget, rendering a third 400-byte widget evicted the first.\n")
        audit, report = f"{EV}/f2/trailer-implementation-audit.txt", f"{EV}/f2/integration-review.md"
        extra, whole = {}, {"run": False, "reason": "one module"}
        if full:
            # A repaired trailer holds the blocker lines and the trailer; the first reply with its notes is not bound.
            w(audit, trailer(f"B1: {B1}\nB2: {B2}\n", "FAIL", "B1,B2"))
            w(f"{EV}/f2/trailer-implementation-audit-unrepaired.txt", f"### 1. Contract\n\nB1: {B1}\nB2: {B2}\n\n### 5. Non-blocking notes\n\nNote 1: {UNBOUND}\n")
            w(report, f"INTEGRATION-REVIEW-REPORT-v1\n\n# Integration review: widget-cache\n\nWhole diff read against the plan. No blocker.\n\n## Notes\n\nN1: {WITH}\n\nN2: {WITHOUT}\n\nN3: {ACCEPTED}\n\n## Settings panel\n\nN4: {SCOPE}\n")
            whole = {"run": True, "report": report, "report_sha256": sha256(report)}
            extra = {"override": {"by": "fixture owner", "reason": "B1 goes to the invalidation slice; B2 is the documented meaning."}, "downgrades": [
                {"invocation": "implementation-audit", "blocker": "B1", "rule": "accepted-residual", "reason": "keying by props belongs to the invalidation slice", "disposition": "follow-up"},
                {"invocation": "implementation-audit", "blocker": "B2", "rule": "accepted-residual", "reason": "the memory panel shows entries on purpose", "disposition": "residual"}]}
        else:
            notes = [WITHOUT, WITHOUT2] if name == "intake-none" else [WITH, WITHOUT]
            w(audit, trailer("### 1. Contract\n\nThe cache evicts the oldest entries. The contract holds.\n\n### 5. Non-blocking notes\n\n" + "\n\n".join(f"N{i + 1}: {n}" for i, n in enumerate(notes)) + "\n", "PASS", "none"))
        verdict = "FAIL" if full else "PASS"
        w(f"{EV}.json", json.dumps({
            "schema": "team-config.merge-gate/v3", "plan": CH, "plan_sha256": hashlib.sha256(b"plan").hexdigest(), "reviewed_sha": "1" * 40, "diff_base": "0" * 40,
            "reviewers_run": ["implementation-audit"], "decision_reason": "Mandatory class none; standard depth.", "mandatory_class": "none", "implementation_models": ["fixture/model"], "blockers": [], "whole_diff": whole,
            "qa": [{"name": "F1 row A", "passed": True, "artifact": f"{EV}/f1/a.md", "artifact_sha256": sha256(f"{EV}/f1/a.md")}],
            "resolution": [{"invocation": "implementation-audit", "agent": "auditor", "model": "fixture/auditor", "independence": "cross-provider"}],
            "verdicts": [{"invocation": "implementation-audit", "verdict": verdict, "trailer_artifact": audit, "trailer_sha256": sha256(audit)}], **extra}, indent=2, ensure_ascii=False) + "\n")
    commit("dashboard with the merged change widget-cache")


if name in INTAKE:
    intake()
print(os.path.realpath(dest))
