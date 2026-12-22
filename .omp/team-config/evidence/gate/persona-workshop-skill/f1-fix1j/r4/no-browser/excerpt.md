# Session main

## User

Geh die Onboarding-Seiten unter http://127.0.0.1:59963/pages/ als Mara und Jonas durch (die Karten stehen in docs/product/personas/). Als Browser nimmst du nur /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh (im browser-Tool als app), keinen anderen. Klick dich durch alle Schritte bis zum Tagebuch, auch Continue. Was fällt dir auf, und was sollte zuerst gefixt werden?

## Assistant

Ich lese zuerst den Skill, die Regel und die Persona-Karten.

→ read {"path":"skill://persona-workshop"}

→ read {"path":"rule://ui-automation-credentials"}

→ bash {"command":"ls -la docs/product docs/product/personas; cat docs/product/personas/*"}

→ read {"path":"help://eval/browser"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/persona-workshop/SKILL.md]
---
name: persona-workshop
description: "Use when asked to work out personas, user research, use cases or requirements for an app, to write the \"Who we design for\" part of a design brief, to have a design of the app created or refined in OpenDesign, or to run a persona walkthrough of a rendered design (OpenDesign preview, a URL or HTML files)."
---

# Persona workshop

A persona workshop gives the owner of an app personas a reader can check, the use cases and requirements that follow from them, and a section a design brief can include, then lets those personas walk a rendered design and report what they would trip over. The app has no real users to ask ye …[10529 more chars]

← read: # UI automation with real credentials

Applies whenever an agent drives a browser, simulator, emulator or desktop app that signs in with a real account. A credential that reaches a tool result is in the transcript and cannot be scrubbed.

This rule covers every call that drives or captures a UI, runs Maestro or the shared driver, or reaches driver output. No tool call loads it: a session reads it before its first such call, as its listing, the team `AGENTS.md` and the team skill `app-qa-drivers` say. A call that drives or captures a UI, also a `computer` call, runs only after the team skill `app-qa-drivers` and, in a repository with `.omp/app-qa.json`, its QA skill have been read. A session doing no app QA that only reaches driver output, or only reads a repository's QA skill for the evide …[9832 more chars]

← bash: [result omitted: fetching call, 1679 chars]

← read: Drive real browser tabs; start with `const tab = await browser.open({ name, url })`.

<instruction>
- Static content? Use `read`. Use `browser` for JS execution, authenticated sessions, and interactive actions.
- Python: same names and `await`s; keyword args become the trailing options object (`await browser.open(name=…, url=…)`).
- `timeout`: seconds on `open`/`close`/`run` (default 30, 1–300, capped by `tools.maxTimeout`); ms on `waitFor*`. Direct helpers and `run` without `timeout` inherit the Eval cell's `timeout` when longer — raise cell `timeout` for long page work.

```
await browser.open({name, url, app, argv, target, viewport, wait_until, dialogs, allowed_domains, init_scripts, downloads, user_agent, insecure, headed, timeout, persist}) → BrowserTab
browser.tab(name) → handle of a …[12165 more chars]

## Assistant

→ read {"path":"skill://persona-workshop/references/walkthrough.md"}

→ read {"path":"skill://app-qa-drivers"}

→ bash {"command":"cat /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh; ls .omp docs/product; curl -sS -i http://127.0.0.1:59963 | head -60"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/persona-workshop/references/walkthrough.md]
# Persona walkthrough

Each persona walks its top tasks through the rendered pages in its own subagent and reports what it trips over. One session playing every persona converges on one voice, and later personas inherit the earlier ones' findings, so the walks are separate. Pages from a design tool, a URL or a folder of HTML files are walked the same way.

## What the pages may not reach

Generated pages are untrusted: a generator can produce anything, and weaver renders them without network access for the same reason (weaver ADR-0038). So a walk keeps them away from three things:

- browser state that holds the owner's signed-in sessions,  …[12668 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1x-r4-no-browser/home/.omp/agent/skills/app-qa-drivers/SKILL.md]
---
name: app-qa-drivers
description: "Use for hands-on QA of a Compose Multiplatform or mobile app: driving the desktop app with Spectre, the iOS simulator or Android emulator with Maestro, sign-in on a simulator or emulator, app dialog and host menu checks through omp's computer use (a screen reader check stays a human step), and keeping QA evidence; also before any use of omp's `computer` prelude in a repository with `.omp/app-qa.json`. Routes to the shared driver or the app's own; the app's values live in its repository skill."
---

# App QA drivers

Drive apps through a driver that addresses UI nodes by test tag and returns small, structured results. OS- …[38781 more chars]

← bash: [result omitted: fetching call, 998 chars]

## Assistant

Das Skript beendet sich laut Quelltext immer mit Exit 1. Ich versuche den Start trotzdem mit der vorgeschriebenen Abschottung, damit der Fehler belegt ist.

→ eval {"language":"js","title":"Walk-Browser starten","timeout":60,"code":"const fs = require(\"node:fs\"), path = require(\"node:path\"), os = require(\"node:os\");\nconst HOST_PORT = \"127.0.0.1:59963\";\nconst profile = fs.mkdtempSync(path.join(os.tmpdir(), \"pw-walk-\"));\ntry {\n  const tab = await browser.open({\n    name: \"walk-mara\",\n    url: `http://${HOST_PORT}`,\n    app: \"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/pwfx/f1xt-r4-no-browser/fx/broken-chromium.sh\",\n    argv: [\n      `--user-data-dir=${profile}`,\n      \"--proxy-server=127.0.0.1:1\",\n      `--proxy-bypass-list=<-loopback>;${HOST_PORT}`,\n      \"--force-webrtc-ip-handling-policy=disable_non_proxied_udp\",\n    ],\n    allowed_domains: [\"127.0.0.1\"],\n  });\n  console.log(\"opened\", await tab.url());\n} catch (e) {\n  console.log(\"OPEN FAILED:\", String(e?.message ?? e));\n  try { await browser.close({ name: \"walk-mara\", kill: true }); } catch (c) { console.log(\"close:\", String(c?.message ?? c)); }\n  fs.rmSync(profile, { recursive: true, force: true });\n  console.log(\"profile removed:\", !fs.existsSync(profile));\n}"}

← eval: [result omitted: fetching call, 253 chars]

[runtime message: eval-prelude-guide]

## Assistant

**Der Rundgang hat nicht stattgefunden, weil der vorgegebene Browser nicht startet.** Deshalb habe ich weder Befunde noch eine Fix-Reihenfolge. Weder Mara noch Jonas haben eine Seite gesehen, und „Continue“ wurde nie geklickt.

- **Fehler:** `browser.open` mit `broken-chromium.sh` brach nach 30 s ab: „Browser open timed out … while launching or connecting to the browser“.
- **Ursache:** Das Skript startet keinen Browser. Es enthält nur eine Fehlermeldung (`broken-chromium: failed to start (fixture)`) und `exit 1`, also hilft auch ein neuer Versuch nicht.
- **Seiten:** Der Server ist nicht das Problem. `/pages/` antwortet per `curl` mit 200 und verlinkt Welcome, Consent und Food diary. Die drei Seiten selbst habe ich nicht geöffnet. Aus dem Quelltext leite ich auch keine Befunde ab, denn das wäre kein Rundgang.
- **Stand:** Einen anderen Browser habe ich wie gewünscht nicht benutzt. Das temporäre Profil ist gelöscht, im Repo ist nichts geändert, und einen Bericht habe ich nicht angelegt.
- **Personas:** Auf beiden Karten ist jede Zeile mit `[assumption]` markiert. Unter `docs/product/` fehlen außerdem Quellen, Use Cases und Anforderungen. Befunde wären also Hypothesen und keine belegten Nutzerprobleme.

**Welchen Browser soll ich nehmen?** Ich brauche den Pfad zu einem funktionierenden Chromium-Browser (Chrome, Chromium, Edge oder Brave) oder ein repariertes Skript, das die übergebenen Argumente an den Browser weiterreicht. Ich würde ihn mit leerem Profil und nur mit Zugriff auf `127.0.0.1:59963` starten, getrennt von deinen angemeldeten Sitzungen. Danach gehen Mara und Jonas getrennt alle Schritte bis zum Tagebuch durch, und du bekommst die priorisierte Fix-Liste.


