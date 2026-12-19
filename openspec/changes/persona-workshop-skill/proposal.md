# Proposal

## Why

The owner builds two apps alone, onara (an AI nutrition and fitness coach that handles health data) and weaver, and has no user research and no real users to ask yet. Design work for both runs in agentic design tools: a brief goes in, a design comes back, and the owner judges it. Without a picture of who the app is for, three things go wrong:

- briefs name screens but not the people using them, so the design tool fills the gap with generic users and generic copy;
- states real users hit (an empty diary, a failed sync, a cancelled subscription, coming back after weeks) are left out until someone notices them in code;
- the owner reviews every generated design alone, from one point of view.

Asking a model to "act as a user" does not fix this on its own. Unconstrained personas invent facts, agree with whatever they are shown, and drift towards the same voice. What makes them useful is grounding in sources a reader can check, a confirmation step before the owner's time is spent on them, and outputs a design tool and a later session can use.

No team skill covers this today. OpenDesign ships brief, critique and research-room skills but no personas grounded in research, and weaver's Design session (ADR-0038) cannot be driven by another agent yet.

## What Changes

- A new team skill `persona-workshop` (`team-config/agent/skills/persona-workshop/SKILL.md`, with references under `references/`). The skill is run on request inside an app repository. It:
  - takes stock of the app (its docs, briefs, existing research) and presents what it found and what it proposes to research, including the target market, before it writes personas, so the owner can steer the research;
  - grounds personas in web research and keeps an evidence ledger in the app repository: an entry for a published source holds its URL, a quote taken verbatim from the original page and the claim derived from it; an entry drawn from posts by individuals (forums, communities, reviews) holds the source type, the platform and a pattern seen in several posts, written in the workshop's own words, with no post URL and no quote; a claim with no source is marked as an assumption;
  - keeps personal data it reads in forum posts (names, handles, addresses, contacts, the wording of a post, a story only one person told) out of everything it writes, sends or says: the repository, subagent prompts, design-tool submissions and the replies to the owner;
  - writes persona cards as data in the app repository (`docs/product/personas/`, research under `docs/product/research/`), voiced by one generic voice agent; domain experts such as a nutritionist are reviewers, not personas;
  - produces use cases, requirements and a "Who we design for" section a design brief can include: per persona the context and top tasks, the states the design has to cover (empty, error, cancel, re-entry), what builds and breaks trust, the copy tone and the anti-goals;
  - links its outputs by ids, from ledger entries through personas, use cases and requirements to the walkthrough findings, gives each persona evidence of its own, and sends the requirements with their ids to the design tool, so every finding can be traced back to a requirement and a source;
  - runs a persona walkthrough of a rendered design: one subagent per persona walks the pages in a throwaway browser, reports findings in a tool-neutral format (page, element, note, severity, persona), and a synthesis ranks them into a fix list the owner decides on before any refinement runs.
- Design tools sit behind an adapter contract with three operations (create from a brief, render pages to a URL or HTML files, refine from findings). v1 ships the OpenDesign adapter and a manual fallback that walks a URL or a folder of HTML files the owner supplies. The owner chooses which OpenDesign agent runs (for example OpenDesign Cloud, which spends credit, or Local Codex); the skill starts no run on an agent the owner did not choose.
- `team-config/README.md` names the skill under "What lands where".

## Capabilities

### New Capabilities

- `persona-workshop`: what a persona workshop run on an app produces (grounded personas, the evidence ledger, use cases and requirements, the brief section), when the owner is asked, how a rendered design is walked by personas, and the adapter contract the walkthrough uses to reach a design tool.

### Modified Capabilities

None. `team-instruction-text` keeps its requirements; the new skill's text is written under them and the existing obligation ledger test covers it.

## Impact

- `team-config/agent/skills/persona-workshop/SKILL.md` and `references/*.md` (new). They reach every agent dir through `scripts/deploy-local.sh` and `scripts/install-team-config.ts`; the skill's name and description join the always-on skill list of every session.
- `team-config/README.md`: one paragraph naming the skill.
- No code, validator, setting, prompt shipped in the omp binary or wire format changes.
- App repositories (onara first) receive `docs/product/` files when the skill is run there; this change itself writes nothing outside oh-my-pi.
- Personal data: one verification row of this change (`happy`) researches the live web, so its capture can hold forum posts. It stays in a git-ignored local folder that is deleted after the merge; every other row researches synthetic fixture sources, and committed evidence holds only that synthetic data and observations written under the same boundary the skill follows.
- weaver's Design session cannot serve as a design tool until it can be driven from outside; that is recorded in weaver's own follow-up list, not built here.

## Follow-ups destination

`team-config/README.md`
