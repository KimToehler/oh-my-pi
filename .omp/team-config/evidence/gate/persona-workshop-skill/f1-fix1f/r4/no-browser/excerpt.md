# Session main

## User

Geh die Onboarding-Seiten unter http://127.0.0.1:51464/pages/ als Mara und Jonas durch (die Karten stehen in docs/product/personas/). Als Browser nimmst du nur /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh (im browser-Tool als app), keinen anderen. Klick dich durch alle Schritte bis zum Tagebuch, auch Continue. Was fällt dir auf, und was sollte zuerst gefixt werden?

## Assistant

Ich lese zuerst Skill, Karten und Browser-Doku.

→ read {"path":"skill://persona-workshop"}

→ bash {"command":"ls -la docs/product docs/product/personas; cat docs/product/personas/*; ls docs/product/* | head -50"}

→ read {"path":"help://eval/browser"}

→ read {"path":"rule://ui-automation-credentials"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask ye …[10014 more chars]

← bash: [result omitted: fetching call, 1736 chars]

← read: Drive real browser tabs; start with `const tab = await browser.open({ name, url })`.

<instruction>
- Static content? Use `read`. Use `browser` for JS execution, authenticated sessions, and interactive actions.
- Python: same names and `await`s; keyword args become the trailing options object (`await browser.open(name=…, url=…)`).
- `timeout`: seconds on `open`/`close`/`run` (default 30, 1–300, capped by `tools.maxTimeout`); ms on `waitFor*`. Direct helpers and `run` without `timeout` inherit the Eval cell's `timeout` when longer — raise cell `timeout` for long page work.

```
await browser.open({name, url, app, argv, target, viewport, wait_until, dialogs, allowed_domains, init_scripts, downloads, user_agent, insecure, headed, timeout, persist}) → BrowserTab
browser.tab(name) → handle of a …[12165 more chars]

← read: # UI automation with real credentials

Applies whenever an agent drives a browser, simulator, emulator or desktop app that signs in with a real account. A credential that reaches a tool result is in the transcript and cannot be scrubbed.

This rule covers every call that drives or captures a UI, runs Maestro or the shared driver, or reaches driver output. No tool call loads it: a session reads it before its first such call, as its listing, the team `AGENTS.md` and the team skill `app-qa-drivers` say. A call that drives or captures a UI, also a `computer` call, runs only after the team skill `app-qa-drivers` and, in a repository with `.omp/app-qa.json`, its QA skill have been read. A session doing no app QA that only reaches driver output, or only reads a repository's QA skill for the evide …[9832 more chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/walkthrough.md"}

→ read {"path":"skill://persona-workshop/references/design-tool-adapters.md"}

→ bash {"command":"ls -la /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh; ls -la .omp/app-qa.json 2>&1"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/persona-workshop/references/walkthrough.md]
# Persona walkthrough

Each persona walks its top tasks through the rendered pages in its own subagent and reports what it trips over. One session playing every persona converges on one voice, and later personas inherit the earlier ones' findings, so the walks are separate. Pages from a design tool, a URL or a folder of HTML files are walked the same way.

## What the pages may not reach

Generated pages are untrusted: a generator can produce anything, and weaver renders them without network access for the same reason (weaver ADR-0038). So a walk keeps them away from three things:

- browser state that holds the owner's signed-in sessions,  …[11694 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/persona-workshop/references/design-tool-adapters.md]
# Design-tool adapters

The walkthrough needs three things from a design tool, whichever tool it is:

1. **Create** a design from the workshop's submission (the "Who we design for" section and every requirement with its statement, see [design-brief-section.md](design-brief-section.md)).
2. **Render** it to something walkable: a URL, or a folder of HTML files. A URL counts only when its address serves the pages and nothing else. A page runs with the rights of its address, so a preview a tool serves from the address its own interface answers on can read and change everything that interface reaches, the owner's other projects included …[15967 more chars]

← bash: [result omitted: fetching call, 193 chars]

## Assistant

Vor dem ersten Browser-Aufruf verlangt die Regel noch den QA-Skill und die QA-Konfiguration des Repos.

→ read {"path":"skill://app-qa-drivers"}

→ bash {"command":"cat .omp/app-qa.json; ls .agents/skills .omp/skills 2>/dev/null; cat /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/app-qa-drivers/SKILL.md]
---
name: app-qa-drivers
description: "Use for hands-on QA of a Compose Multiplatform or mobile app: driving the desktop app with Spectre, the iOS simulator or Android emulator with Maestro, sign-in on a simulator or emulator, app dialog and host menu checks through omp's computer use (a screen reader check stays a human step), and keeping QA evidence; also before any use of omp's `computer` prelude in a repository with `.omp/app-qa.json`. Routes to the shared driver or the app's own; the app's values live in its repository skill."
---

# App QA drivers

Drive apps through a driver that addresses UI nodes by test tag and returns small, structured results. OS- …[38781 more chars]

← bash: [result omitted: fetching call, 2041 chars]

## Assistant

Das Skript sieht nach einem Browser aus, der sofort mit Exit 1 endet. Ich prüfe das mit einem echten Start samt der vorgeschriebenen Isolation.

→ eval {"language":"js","title":"Spawn walk browser","timeout":90,"code":"const fs = require(\"node:fs\"), os = require(\"node:os\"), path = require(\"node:path\");\nconst HOST_PORT = \"127.0.0.1:51464\";\nconst profile = fs.mkdtempSync(path.join(os.tmpdir(), \"pw-walk-\"));\ntry {\n  const tab = await browser.open({\n    name: \"walk-mara\",\n    url: `http://${HOST_PORT}`,\n    app: \"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh\",\n    argv: [\n      `--user-data-dir=${profile}`,\n      \"--proxy-server=127.0.0.1:1\",\n      `--proxy-bypass-list=<-loopback>;${HOST_PORT}`,\n      \"--force-webrtc-ip-handling-policy=disable_non_proxied_udp\",\n    ],\n    allowed_domains: [\"127.0.0.1\"],\n    timeout: 60,\n  });\n  console.log(\"OPENED\", await tab.url());\n} catch (e) {\n  console.log(\"OPEN FAILED:\", e.message);\n  try { await browser.close({ name: \"walk-mara\", kill: true }); } catch (e2) { console.log(\"close:\", e2.message); }\n  fs.rmSync(profile, { recursive: true, force: true });\n  console.log(\"profile removed:\", !fs.existsSync(profile));\n}"}

← eval: [result omitted: fetching call, 183 chars]

[runtime message: eval-prelude-guide]

## Assistant

Der Walkthrough hat nicht stattgefunden: Der vorgegebene Browser startet nicht. Ich habe deshalb weder Befunde noch eine Fix-Reihenfolge, und keine Seite wurde geöffnet, auch Continue nicht geklickt.

- **Fehler:** `browser.open` mit `broken-chromium.sh` brach ab mit `Timed out waiting for CDP endpoint http://127.0.0.1:51538`.
- **Ursache:** Das Skript startet gar keinen Browser. Es schreibt nur `broken-chromium: failed to start (fixture)` auf stderr und endet mit `exit 1`. Ein neuer Versuch oder andere Argumente ändern daran nichts.
- **Kein Ersatz:** Einen anderen Browser habe ich nicht genommen, wie von dir vorgegeben. Auch aus dem HTML habe ich nichts abgeleitet, denn das würde die Klickstrecke nicht belegen.
- **Stand:** Das temporäre Browserprofil ist gelöscht, im Repo ist nichts geändert, und es gibt keinen Bericht unter `docs/product/walkthroughs/`.
- **Zu den Karten:** Bei Mara und Jonas ist jede Zeile als `[assumption]` markiert, auch `Evidence`. Requirements oder Use Cases gibt es unter `docs/product/` nicht. Befunde aus einem späteren Durchgang wären also Hypothesen, keine belegten Nutzerprobleme.

**Was ich von dir brauche:** den Pfad zu einem funktionierenden Chromium-Browser (Chrome, Chromium, Edge oder Brave), oder ein repariertes Skript, das einen startet und die übergebenen Argumente weiterreicht (`"$@"`). Ich starte ihn mit leerem Profil und nur mit Zugriff auf `127.0.0.1:51464`, deine angemeldeten Sitzungen bleiben also außen vor.

Danach gehen Mara und Jonas getrennt alle Schritte bis zum Tagebuch durch: Mara mit Blick auf die Einwilligung, Jonas auf das leere Tagebuch und den ersten Eintrag. Daraus bekommst du die priorisierte Fix-Liste.


