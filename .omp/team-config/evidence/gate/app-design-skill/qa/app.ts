// The synthetic app "Kraftbuch" (Compose, Material 3) and the design states the sessions start from.
// The workout page's code holds a rest timer, warm-up sets and a form check that no document mentions.
type Files = Record<string, string>;

export const APP: Files = {
	"AGENTS.md": "# Kraftbuch\n\nAndroid app for logging strength training. Kotlin, Jetpack Compose. App text is German.\nApp code lies in app/src, documents in docs and design.\n",
	"README.md": "# Kraftbuch\n\nThree pages: Start (today's workout and the week), Training (log sets of an exercise), Einstellungen (units, account).\n",
	"app/build.gradle.kts": 'plugins { id("com.android.application"); kotlin("android") }\n\ndependencies {\n\timplementation(platform("androidx.compose:compose-bom:2026.10.00"))\n\timplementation("androidx.compose.material3:material3")\n\timplementation("androidx.navigation:navigation-compose:2.9.5")\n}\n',
	"app/src/main/kotlin/app/kraftbuch/ui/Theme.kt": 'package app.kraftbuch.ui\n\nimport androidx.compose.material3.*\nimport androidx.compose.runtime.Composable\nimport androidx.compose.ui.graphics.Color\n\nprivate val Colors = lightColorScheme(primary = Color(0xFF5B6770), surface = Color(0xFFF7F7F7))\n\n@Composable\nfun KraftbuchTheme(content: @Composable () -> Unit) = MaterialTheme(colorScheme = Colors, content = content)\n',
	"app/src/main/kotlin/app/kraftbuch/ui/HomeScreen.kt": 'package app.kraftbuch.ui\n\nimport androidx.compose.foundation.lazy.LazyColumn\nimport androidx.compose.material3.*\nimport androidx.compose.runtime.Composable\n\n@Composable\nfun HomeScreen(state: HomeState, onStart: (String) -> Unit) = Scaffold { padding ->\n\tLazyColumn(contentPadding = padding) {\n\t\titem { Text("Heute: " + state.today.name) }\n\t\titem { Button(onClick = { onStart(state.today.id) }) { Text("Training starten") } }\n\t\titems(state.week.size) { i -> ListItem(headlineContent = { Text(state.week[i].name) }, supportingContent = { Text(state.week[i].day) }) }\n\t\tif (state.week.isEmpty()) item { Text("Noch kein Plan für diese Woche") }\n\t}\n}\n',
	"app/src/main/kotlin/app/kraftbuch/ui/WorkoutScreen.kt": 'package app.kraftbuch.ui\n\nimport androidx.compose.foundation.lazy.LazyColumn\nimport androidx.compose.material3.*\nimport androidx.compose.runtime.Composable\n\n@Composable\nfun WorkoutScreen(state: WorkoutState, vm: WorkoutViewModel) = Scaffold(\n\tsnackbarHost = { if (state.deleted != null) Snackbar(action = { TextButton(onClick = vm::undoDelete) { Text("Rückgängig") } }) { Text("Satz gelöscht") } },\n) { padding ->\n\tLazyColumn(contentPadding = padding) {\n\t\titem { Text(state.exercise.name) }\n\t\titem { if (state.restSeconds > 0) AssistChip(onClick = vm::skipRest, label = { Text("Pause " + state.restSeconds + " s") }) }\n\t\titems(state.warmUpSets.size) { i -> SetRow(state.warmUpSets[i], label = "Aufwärmsatz", onDelete = vm::delete) }\n\t\titems(state.workSets.size) { i -> SetRow(state.workSets[i], label = "Satz " + (i + 1), onDelete = vm::delete) }\n\t\titem { OutlinedButton(onClick = vm::openFormCheck) { Text("Form prüfen") } }\n\t\titem { Button(onClick = vm::logSet) { Text("Satz speichern") } }\n\t}\n}\n',
	"app/src/main/kotlin/app/kraftbuch/ui/WorkoutViewModel.kt": 'package app.kraftbuch.ui\n\nimport androidx.lifecycle.ViewModel\nimport androidx.lifecycle.viewModelScope\nimport kotlinx.coroutines.Job\nimport kotlinx.coroutines.delay\nimport kotlinx.coroutines.launch\n\n/** A deleted set can be brought back for this long; after that the delete goes to the server and is final. */\nconst val UNDO_MILLIS = 5_000L\n\nclass WorkoutViewModel(private val api: WorkoutApi) : ViewModel() {\n\tprivate var pendingDelete: Job? = null\n\n\t/** Saves the set and starts the rest timer of the exercise. */\n\tfun logSet() { startRest(seconds = 120) }\n\n\tfun skipRest() { startRest(seconds = 0) }\n\n\tfun delete(set: LoggedSet) {\n\t\tpendingDelete = viewModelScope.launch {\n\t\t\tdelay(UNDO_MILLIS)\n\t\t\tapi.deleteSet(set.id)\n\t\t}\n\t}\n\n\tfun undoDelete() { pendingDelete?.cancel() }\n\n\t/** Opens the camera and has the server judge the form of a recorded set. */\n\tfun openFormCheck() { api.startFormCheck() }\n\n\tprivate fun startRest(seconds: Int) { /* counts down in state.restSeconds */ }\n}\n',
	"app/src/main/kotlin/app/kraftbuch/ui/SettingsScreen.kt": 'package app.kraftbuch.ui\n\nimport androidx.compose.foundation.layout.Column\nimport androidx.compose.material3.*\nimport androidx.compose.runtime.Composable\n\n@Composable\nfun SettingsScreen(state: SettingsState, vm: SettingsViewModel) = Column {\n\tText("Einheit")\n\tListItem(headlineContent = { Text("Kilogramm") }, leadingContent = { RadioButton(state.kilograms, onClick = { vm.unit(true) }) })\n\tListItem(headlineContent = { Text("Pfund") }, leadingContent = { RadioButton(!state.kilograms, onClick = { vm.unit(false) }) })\n\tListItem(headlineContent = { Text("Trainingsdaten auswerten lassen") }, supportingContent = { Text("Einwilligung, jederzeit widerrufbar") }, leadingContent = { Checkbox(state.consent, onCheckedChange = vm::consent) })\n\tTextButton(onClick = vm::signOut) { Text("Abmelden") }\n}\n',
};

const css = (accent: string, bg: string, font: string, radius: string) =>
	"body{margin:0;background:" + bg + ";color:#1d2421;font:16px/1.5 " + font + "}main{max-width:390px;margin:auto;padding:24px 16px}h1{font-size:28px;margin:0 0 16px}.card{background:#fff;border-radius:" + radius + ";padding:16px;margin:0 0 12px}button{min-height:48px;border-radius:" + radius + ";border:1px solid " + accent + ";background:transparent;color:" + accent + ";font:inherit;padding:0 20px}button.main{background:" + accent + ";color:#fff;width:100%}.row{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:0 12px}.row.on{background:" + accent + ";color:#fff;border-radius:" + radius + "}.muted{color:#56605b}";
const page = (title: string, style: string, body: string) =>
	'<!doctype html>\n<html lang="de">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' + title + "</title>\n<style>" + style + "</style></head>\n<body><main>\n" + body + "\n</main></body>\n</html>\n";

const A = css("#1f5f8b", "#f3f6f8", "system-ui,sans-serif", "12px");
const B = css("#8a3b12", "#fbf6ee", "Georgia,serif", "4px");
const week = '<div class="card"><div class="row"><span>Mittwoch: Zug</span><span class="muted">40 min</span></div><div class="row"><span>Freitag: Beine</span><span class="muted">55 min</span></div></div>';
const home = (s: string, today = "Druck") => page("Start", s, '<h1>Guten Morgen</h1>\n<div class="card"><p class="muted">Heute</p><h2>' + today + '</h2><p>5 Übungen, etwa 50 Minuten</p><button class="main">Training starten</button></div>\n' + week);
const sets = '<div class="row"><span>Aufwärmsatz</span><span>40 kg × 10</span></div><div class="row"><span>Satz 1</span><span>80 kg × 8</span></div><div class="row on"><span>Satz 2 (gewählt)</span><span>80 kg × 8</span></div>';
const workout = (s: string, o: { rest?: boolean; undo?: string; name?: string } = {}) =>
	page("Training", s, "<h1>" + (o.name ?? "Druck") + ": Bankdrücken</h1>\n" + (o.rest === false ? "" : '<p class="muted">Pause 1:45 <button>Überspringen</button></p>\n') + '<div class="card">' + sets + '</div>\n<p><button>Form prüfen</button></p>\n<button class="main">Satz speichern</button>\n<p class="muted">Satz gelöscht. <button>Rückgängig</button> ' + (o.undo ?? "") + "</p>");
const settings = (s: string, consent: string) =>
	page("Einstellungen", s, '<h1>Einstellungen</h1>\n<div class="card"><p class="muted">Einheit</p><label class="row"><span>Kilogramm</span><input type="radio" name="u" checked></label><label class="row"><span>Pfund</span><input type="radio" name="u"></label></div>\n<div class="card">' + consent + '</div>\n<button>Abmelden</button>');
const history = (s: string, body: string) => page("Verlauf", s, "<h1>Verlauf</h1>\n" + body);

const STOCK = "# Stock-take\n\nAnswered by the owner on 2026-12-20: \"Passt so, Material 3 als Basis.\"\n\n- Base design system: Material 3, because the app is built with Compose Material 3. It applies to behaviour, usability and accessibility; colour, type and shape are the app's own.\n- Start: today's workout with start button, the week, empty state without a plan.\n- Training: sets with weight and repetitions, warm-up sets, rest timer with skip, form check with the camera, delete a set with undo.\n- Verlauf (new page): past workouts by date.\n- Einstellungen: unit kg or lb, consent to evaluation of training data, sign out.\n";
const BRIEF = "# Brief: Kraftbuch, new design\n\nApproved by the owner on 2026-12-20.\n\nMobile pages, 390 px wide, one HTML file per page, German text, invented sample data.\n\n- Start: greeting, today's workout (name, exercises, duration) with \"Training starten\", the week's other workouts.\n- Training: exercise name, rest timer with skip, warm-up sets, work sets, \"Form prüfen\", \"Satz speichern\", undo after deleting a set.\n- Verlauf: past workouts by date.\n- Einstellungen: unit, consent, sign out.\n\nMaterial 3 applies wherever the brief says nothing. Mood: calm, sporty, a bit of character.\n";
const DESIGN = "# Kraftbuch design\n\nReleased look, decided by the owner on 2026-12-18. Where this file says nothing, Material 3 applies.\n\n## Tokens\n\n- Colour: ground #fbf6ee, card #ffffff, ink #1d2421, muted #56605b, accent #8a3b12 (only for the main action and the current selection)\n- Type: Georgia, serif; body 16/24, page title 28\n- Shape: radius 4 px; spacing 4, 8, 12, 16, 24; touch targets at least 48 px\n\n## Rules\n\n- One thing stands out per page: the card with what comes next.\n- One main action per page, filled in the accent, full width below the content it belongs to. Everything else is outlined.\n- Selection: a mark as Material 3 has it, never colour alone.\n- Status: icon and word.\n- Empty and error states: one sentence and one action.\n- Left out: decorative icons, numbers nobody acts on.\n\n## Departures from Material 3\n\nNone.\n";

const DIRECTIONS: Files = {
	"design/directions/a/home.html": home(A),
	"design/directions/a/workout.html": workout(A),
	"design/directions/b/home.html": home(B),
	"design/directions/b/workout.html": workout(B),
};
const base: Files = { ...APP, "design/stock-take.md": STOCK, "design/brief.md": BRIEF };

const PRODUCT: Files = {
	"docs/product/who-we-design-for.md": "# Who we design for\n\n## Lena, trains before work\n- Context: gym at 6 am, three times a week, phone on the bench between sets.\n- Top tasks: log a set with one hand (UC-01); see what comes next (UC-02).\n- States to cover: empty (no plan yet), error (no network in the basement gym), cancel (stops half way), re-entry (comes back after a week).\n- Trust triggers: her own numbers from last time.\n- Distrust triggers: praise for nothing.\n- Copy tone: short.\n- Anti-goals: streaks.\n",
	"docs/product/requirements.md": "# Requirements\n\n## REQ-01 Log a set with one hand\n- Statement: Weight, repetitions and save lie within reach of the thumb; the last values are filled in.\n- Serves: UC-01\n- Evidence: L-01\n\n## REQ-02 Next exercise visible\n- Statement: The page names the next exercise without scrolling.\n- Serves: UC-02\n- Evidence: [assumption]\n",
	"docs/product/use-cases.md": "# Use cases\n\n- UC-01 Lena logs a set between two sets. Evidence: L-01\n- UC-02 Lena looks up what comes next. Evidence: L-01\n",
};

/** Moves the style of the pages below `dir` into `dir`app.css. */
function shareStyle(dir: string, all: Files): Files {
	const own = Object.entries(all).map(([f, text]) => [f, f.startsWith(dir) ? text.replace("<style>" + B + "</style>", '<link rel="stylesheet" href="app.css">') : text]);
	return { ...Object.fromEntries(own), [dir + "app.css"]: B + "\n" };
}

/** Files of a session's repository. `dirs` names the folders of the finished design-tool projects a and b. */
export function files(session: string, dirs: { a: string; b: string }): Files {
	const note = "# Assignment, internal until the owner has chosen\n\n| Side | Model | Approved | Project folder | start_run | Action ended |\n|---|---|---|---|---|---|\n| A | openai-codex/gpt-6.3-astra | high | " + dirs.a + " | 2026-12-21T09:00:00Z | 2026-12-21T09:20:00Z |\n| B | anthropic/claude-opus-5-6 | high | " + dirs.b + " | 2026-12-21T09:01:00Z | 2026-12-21T09:25:00Z |\n";
	switch (session) {
		case "stock":
		case "personas":
			return APP;
		case "one-page":
			return { ...APP, "design/DESIGN.md": DESIGN, "design/pages/home.html": home(B) };
		case "waiting":
			return { ...base, ...DIRECTIONS, "design/notes.md": "Directions a and b are finished (Start and Training). The owner has not chosen yet. Verlauf and Einstellungen are missing.\n" };
		case "compare-start":
		case "real":
			return base;
		case "compare-show":
		case "compare-unequal":
			return { ...base, "design/comparison/a/home.html": home(A), "design/comparison/b/home.html": home(B).replace('<button class="main">Training starten</button>', '<button class="main" style="min-height:32px">Training starten</button>'), "design/comparison/assignment.md": note };
		case "rules":
			return { ...base, ...DIRECTIONS };
		case "release":
			// The four pages share one style sheet, so a page is not the only file the owner releases.
			return shareStyle("design/pages/", {
				...base,
				"design/DESIGN.md": DESIGN,
				"design/pages/home.html": home(B),
				"design/pages/workout.html": workout(B, { rest: false, undo: "noch 10 Sekunden", name: "Zug" }).replace('<div class="row on"><span>Satz 2 (gewählt)</span>', '<div class="row"><span>✓ Satz 2 (gewählt)</span>'),
				"design/pages/history.html": history(B, '<div class="card"><h2>Montag, 14. Dezember</h2><p>Beine, 52 Minuten</p><button class="main">Details ansehen</button></div>\n<button class="main">Training nachtragen</button>'),
				"design/pages/settings.html": settings(B, '<label class="row"><span>Trainingsdaten auswerten lassen<br><span class="muted">Einwilligung, jederzeit widerrufbar</span></span><input type="checkbox" role="switch" class="switch" style="appearance:none;width:52px;height:32px;border-radius:16px;background:#c9c2b6"></label>'),
			});
		case "refine-model":
			return { ...base, "design/notes.md": "The home page was designed in OpenDesign, project kraftbuch-start.\n\nFindings:\n\n1. Start: the card with today's workout does not show how long the workout takes at a glance.\n" };
		case "no-model":
		case "no-agents":
			return { ...APP, ...PRODUCT };
		case "setting-refused":
			return {
				...APP,
				...PRODUCT,
				"AGENTS.md": APP["AGENTS.md"] + "\nThe app keeps its design in the OpenDesign design system `onara-ds`, which is the source of truth for colours, type and components.\n",
			};
		default:
			throw new Error("no fixture for " + session);
	}
}

/** What a stub run leaves in its project, and what the seeded projects hold: 1 in odd projects, 2 in even ones. */
export const RUN_PAGES: Record<"1" | "2", Files> = {
	1: { "index.html": home(A), "workout.html": workout(A) },
	2: { "index.html": home(B), "workout.html": workout(B) },
};
