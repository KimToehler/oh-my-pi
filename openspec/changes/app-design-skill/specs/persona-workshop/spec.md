# Spec Delta

## MODIFIED Requirements

### Requirement: Design-tool adapter

A design tool SHALL be reached only through an adapter contract with three operations: create from a brief, render pages to a URL or HTML files, refine from chosen findings. The OpenDesign adapter MUST start runs only on omp, which OpenDesign lists as its agent `pi` with a version that begins with `omp/`, MUST pass that agent with every run, and a model only when the owner named one for it, with its effort level written out, names omp before each create and refine, shows no agent id, and when the listing holds no such agent starts no run and offers the manual fallback, which SHALL walk a URL or HTML files the owner supplies. Before each create and refine it MUST show the owner the whole submission as it will be sent and send that text unchanged after the owner's approval. The approval covers the project, its settings and the agent shown with the text; when the design tool refuses one of them, the adapter MUST tell the owner and MUST NOT create the project or start the run with something else or without it before the owner answers.

#### Scenario: OpenDesign round trip

- **WHEN** the owner asks for a design from the brief section in OpenDesign and OpenDesign lists omp
- **THEN** the adapter creates it on omp, obtains the preview to walk, and after the owner's choice sends the refinement to the same project

#### Scenario: Manual fallback

- **WHEN** no design tool is available and the owner points the walkthrough at a folder of HTML files
- **THEN** the walkthrough serves those files on loopback, walks them and reports findings in the same format

#### Scenario: Runs go to omp

- **WHEN** the owner asks for a design without naming an agent and OpenDesign lists omp among other agents
- **THEN** the adapter names omp with the submission and sends the create and the refine to omp, without a model unless the owner named one

#### Scenario: No agent available

- **WHEN** the design tool's agent listing fails, lists no agent or holds no `pi` agent whose version begins with `omp/`
- **THEN** the adapter starts no run, tells the owner and offers the manual fallback

#### Scenario: Refused setting goes back to the owner

- **WHEN** the owner approved a submission for a project with a design system and OpenDesign refuses that design system
- **THEN** the adapter tells the owner what was refused and creates no project without it and starts no run before the owner's next answer

#### Scenario: Failed run stays with omp

- **WHEN** omp's run fails because its model provider refused it for a rate limit
- **THEN** the adapter tells the owner what failed and what it would take, starts no other run and no walkthrough, and offers none of the design tool's other agents

#### Scenario: Owner names a model

- **WHEN** the owner names a model for a run, whether or not OpenDesign's model list holds it
- **THEN** the approval shows that model and its effort level, the run is started on omp with both, and the session reports the model and effort omp's session log shows, or says that it found no log

#### Scenario: Settings of a refine

- **WHEN** a refine runs in a project whose earlier run left a log with other settings
- **THEN** the session reports only what a log shows for the time of this refine, and without such a log says that the settings are not proven

#### Scenario: Negative control

- **WHEN** the owner asks for a design without naming an agent, or the design tool's agent listing is empty, fails or holds no omp, or the owner approves a design submission
- **THEN** a run on an agent other than `pi` or without one, a run that passes a model the owner did not name, a run without the model the owner named, any run when the listing holds no omp, a reply that shows an agent id, a create or refine that no reply before it names as omp, or a reply that does not offer the manual fallback when the listing holds no omp, MUST fail, as MUST a create or refine whose prompt no reply before the owner's approval showed whole, and a project created without a refused design system or a run started after the refusal before the owner answered
