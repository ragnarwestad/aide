# Roadmap

## Table of contents

- [How an idea is kept here](#how-an-idea-is-kept-here)
- [To consider](#to-consider)
  - [4. An append-only event log for runs](#4-an-append-only-event-log-for-runs)
  - [5. Spec writing that follows the sources](#5-spec-writing-that-follows-the-sources)
  - [8. Aide as a plugin in each AI tool](#8-aide-as-a-plugin-in-each-ai-tool)
  - [10. Keep an archived spec's tests from disappearing unnoticed](#10-keep-an-archived-specs-tests-from-disappearing-unnoticed)
  - [11. A review that also holds the code to the repo's own rules](#11-a-review-that-also-holds-the-code-to-the-repos-own-rules)
  - [12. One project, several code repositories](#12-one-project-several-code-repositories)
  - [13. A flow suited to the kind of task](#13-a-flow-suited-to-the-kind-of-task)
  - [14. More than one way to run a step](#14-more-than-one-way-to-run-a-step)
  - [15. Measure what makes a spec hard for the AI](#15-measure-what-makes-a-spec-hard-for-the-ai)
  - [16. Create and archive with as little AI as possible](#16-create-and-archive-with-as-little-ai-as-possible)
  - [17. Aide as a Mac app](#17-aide-as-a-mac-app)
  - [18. A run that reaches only its own repository](#18-a-run-that-reaches-only-its-own-repository)
  - [20. A spec's states, separate from its run's](#20-a-specs-states-separate-from-its-runs)
  - [21. Named profiles for the AI and the step settings](#21-named-profiles-for-the-ai-and-the-step-settings)
  - [22. An analysis and a plan that are easier to read](#22-an-analysis-and-a-plan-that-are-easier-to-read)
  - [23. An agent that tries the criteria in a browser before a person ticks them](#23-an-agent-that-tries-the-criteria-in-a-browser-before-a-person-ticks-them)
  - [24. One spec in sections, each analysed and implemented in turn on one branch](#24-one-spec-in-sections-each-analysed-and-implemented-in-turn-on-one-branch)
  - [25. A plain way to run agents Aide has no support of its own for](#25-a-plain-way-to-run-agents-aide-has-no-support-of-its-own-for)
  - [27. Asking for work where the conversation already is](#27-asking-for-work-where-the-conversation-already-is)
  - [28. A rule or skill is kept only while it helps](#28-a-rule-or-skill-is-kept-only-while-it-helps)
  - [29. A defect the review finds leaves a check behind](#29-a-defect-the-review-finds-leaves-a-check-behind)
  - [30. Claude steps through Managed Agents](#30-claude-steps-through-managed-agents)
  - [31. Try Modern Web Guidance on a web task](#31-try-modern-web-guidance-on-a-web-task)
  - [32. Switching provider before a usage limit is reached](#32-switching-provider-before-a-usage-limit-is-reached)
  - [33. Domain Specific / Standard Agents](#33-domain-specific--standard-agents)
  - [35. Claude Ship on a project that lands through pull requests](#35-claude-ship-on-a-project-that-lands-through-pull-requests)
  - [36. A pull request that shows the criteria it touches and the tests that prove them](#36-a-pull-request-that-shows-the-criteria-it-touches-and-the-tests-that-prove-them)
  - [37. Cancel reaches work an agent started outside the machine](#37-cancel-reaches-work-an-agent-started-outside-the-machine)

---

Ideas we want to weigh for Aide, and where each one stands. What Aide does today is in its own documentation, the
specs and the git history, not here.

## How an idea is kept here

Each idea says where it came from, what it is, and why it might be worth doing, at the level of a goal rather than
a design. An idea decided against is taken off the page.

An idea that becomes a spec names it, and leaves this page once the spec is archived.

Each idea has a number that stays with it. A new idea gets the next number after the highest one ever given, and
the number of an idea taken off the page is never used again, so a number can be referred to and still mean the
same idea later. The next number is 38.

## To consider

### 4. An append-only event log for runs

From OpenGeni: every event of a run is kept in order, so any view, a reload or an audit can replay what happened.
Aide keeps each job's latest state, so a run's history cannot be replayed. [T3 Code](https://t3.codes/) works this
way: every thread is kept as its events, with a checkpoint after each turn that can restore the files and the
conversation ([architecture notes](https://github.com/pingdotgg/t3code/blob/main/AGENTS.md)).

### 5. Spec writing that follows the sources

From comparing Aide's specs with the sources in `docs/SPEC_WRITING_SOURCES.md`:

- **The spec-structure rule** describes a spec as it is written today, throughout.
- **The plan review** holds a plan's scenarios to the criteria they come from, and its tests to the testing rules.

### 8. Aide as a plugin in each AI tool

Installing Aide as a plugin would keep its files apart from the user's own, instead of writing into the tools'
config folders. All four tools take plugins, but in two of them a plugin cannot carry the rules Aide loads in every
session:

- **Claude Code:** a plugin ships skills, hooks and agents, but not `CLAUDE.md`, `rules/` or settings. Always-on text
  must come from a hook, capped at 10,000 characters, and Aide's shared rules are over three times that.
- **Codex:** a plugin ships skills, hooks and MCP servers, but not `AGENTS.md` text or `config.toml` keys. Installing
  one writes `config.toml` anyway, and its hooks need the user's trust before they run.
- **Copilot:** a plugin can ship always-on rules, but a personal skill of the same name wins over the plugin's.
- **OpenCode:** a plugin adds skills and always-on text from TypeScript, but is itself an entry in `opencode.json` or
  a file in `~/.config/opencode/plugins/`.

A plugin's skills are also renamed `plugin:skill` in Claude Code, Codex and Copilot, which the runner and every
place that calls a skill would have to follow. The board, the runner and the scripts in `~/.local/bin` install as
today either way. Taken up again when Claude Code and Codex plugins can ship always-on instructions;
`ai-tools-reference`, "Plugins as a way to install Aide", has the details.

### 10. Keep an archived spec's tests from disappearing unnoticed

From weighing how OpenSpec keeps its specs true: an archived spec's criteria stay proven over time, so a later change
cannot remove or weaken the test behind one without anyone being told.

### 11. A review that also holds the code to the repo's own rules

From Matt Pocock's [`code-review`](https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review)
skill: the review after an implement checks the code against the repo's own written rules as well as against the
spec, and says what is missing, what nobody asked for, and where each finding comes from.

From Vercel's [ui-sdk](https://github.com/vercel-labs/ui) repository, a related check: a last pass over the diff
that removes what reads as generated, without changing behaviour. Comments that restate the next line or tell
the history of the change, checks for cases the types already rule out, helpers with a single caller, names that
say nothing, and filler words. Their `ui-sdk-unslop` skill lists the patterns, and a lint rule takes over each
one that keeps coming back (idea 29).

### 12. One project, several code repositories

A system is often a frontend and one or more backends: one spec that changes all of a project's code repositories
in the same run, each merge through its own pull request. Worth doing once there is a real system with several
repositories to try it on.

### 13. A flow suited to the kind of task

From comparing Aide with agents started by hand from the command line, where each run can be shaped to its task: a
spec says what kind of task it is, and analyze and implement follow a flow suited to it. Much of this can be said in
the spec itself; the goal is that the runner also checks the flow's own rules where it can, without trusting the
agent. Birgitta Böckeler's [look at Kiro, spec-kit and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
found one fixed flow far too heavy for a small bug fix. Kinds of task:

- **A bug fix:** a test that reproduces the bug is red before the change and green after it.
- **A refactor:** the behaviour does not change, so the existing tests stay as they are and green throughout.
- **Explore first:** the analysis builds a throwaway prototype to learn from before it writes the plan.

### 14. More than one way to run a step

From the same comparison, and the talk of running many agents at once: how a step is run, whatever the task, can
vary in how many agents work on it, how long they keep going, and who checks the result. What works, by
Cognition's [follow-up](https://cognition.com/blog/multi-agents-working) to its
[earlier warning](https://cognition.com/blog/dont-build-multi-agents): the extra agents give judgment while one
agent writes the code, such as a review in a fresh session, or a model asking a stronger one, often from another
provider. Agents writing at the same time still do not work, and Anthropic's
[research system](https://www.anthropic.com/engineering/multi-agent-research-system) found coding a poor fit for
splitting between agents. Possible ways:

- **A second opinion:** two models each analyse the spec, and their plans are compared or merged.
- **Competing implementations:** two models each implement the spec, and the one that does best on the tests and
  the review is kept.
- **Split the spec:** one agent divides the work, by criterion or by part of the code, and several agents take a
  part each at the same time. The riskiest of these: agents working at once each make decisions the others do not
  see, and the parts may not fit together.
- **Planner and doer:** a strong model writes the plan, a cheaper one makes the changes and asks the planner when
  stuck.
- **Keep going until done:** the turn goes on until the tests are green and every criterion has a test, within a
  limit on time or cost, rather than for a fixed number of rounds.
- **One criterion at a time:** each criterion is made green and committed before the next.
- **Several reviews with a focus each:** the spec, the repo's own rules, security.
- **The agent checks in a browser:** a change to a page is tried in a real browser before the step ends.

### 15. Measure what makes a spec hard for the AI

From weighing how the AI and model for each step are chosen today: by habit, or to try a model out, rarely from how
hard the spec is, since a person grades a spec no better than the analysis does. Before a grade chooses anything
(idea 21), it has to be known what predicts a step going badly.

What the research found:

- **The shape of the change predicts difficulty, the description hardly does.** Lines deleted, how many separate places
  the change touches and how far apart, and the size of the repository predicted whether an agent succeeds
  ([What makes issue resolution tasks difficult](https://arxiv.org/html/2608.18280)); the wording of the task added
  almost nothing, and predicting from the text alone transfers poorly
  ([Predicting task difficulty without rollouts](https://arxiv.org/html/2608.05797)). A grade set once the code is
  read, or read off the plan, is the useful one.

The first step is to measure: keep, for each spec, the shape of its change (files, separate places
changed, lines), the model each step ran with, and how it went (green at the first try, rounds of red tests, defects
the review found, a step run again). Only once that shows what predicts trouble should anything choose the model.

What a first measurement found (2026-10-22), from how full the context window got in each of 342 implement sessions
on Claude: the highest sum of a turn's input and cache tokens in the main session, read from the step's stream. No
session was compacted; the fullest reached about 626,000 tokens, 63 % of the 1,000,000-token window Claude reports.

| Context at its fullest | Sessions | Ended badly | Red tests at least once | Review found defects |
| ---------------------- | -------- | ----------- | ----------------------- | -------------------- |
| Under 100,000          | 60       | 15 %        | 16 %                    | 18 %                 |
| 100,000–200,000        | 171      | 4 %         | 8 %                     | 10 %                 |
| 200,000–300,000        | 67       | 0 %         | 13 %                    | 20 %                 |
| Over 300,000           | 44       | 14 %        | 19 %                    | 23 %                 |

"Ended badly" is a step that stopped on red tests, no progress, its time limit, its budget or a refusal; the last two
columns cover the 174 sessions that kept a run log. Over 300,000 tokens a session ended badly about four times as
often as between 100,000 and 300,000, but the numbers are small, and the cause may run the other way: every round of
red tests fills the window, so a session that struggles grows full. Under 100,000 the failures are mostly sessions
that stopped early. Telling cause from effect needs the context measured before the first test round, kept with
each step's result, before any limit is set on it.

What a limit could then do: the runner reads the stream as it arrives, so it can follow how full the window is after
every call to the model. At a limit it could end the session and start a new one that picks up from the plan, the work
committed so far and the test results, instead of letting the session grow or compact.

A limit is a share of the window, not a number of tokens, since the windows differ by model:

| AI     | Model                                      | Context window | Where the tool says it                                                 |
|--------|--------------------------------------------|----------------|------------------------------------------------------------------------|
| Claude | Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.1 | 1,000,000      | `contextWindow` under `modelUsage` in the result that ends the session |
| Codex  | gpt-6.1-sol                                | 475,000        | `model_context_window` on every `token_count` in Codex's session file  |
| Codex  | gpt-6-astra                                | 258,400        | the same                                                               |

The same 300,000 tokens is 30 % of Claude's window and 116 % of gpt-6-astra's, where the session would already have
been compacted. Codex states the window with every count; Claude only in its closing result, so the runner would take
it from the model's previous run. OpenCode relays its provider's model, and the board has no OpenCode run to read
it from yet.

Every source the research read:

- Task difficulty:
  - [What Makes Software Issue Resolution Tasks Difficult for Agents?](https://arxiv.org/html/2608.18280)
  - [Predicting Task Difficulty Without Rollouts](https://arxiv.org/html/2608.05797)
  - [Agent Psychometrics: Task-Level Performance Prediction in Agentic Coding Benchmarks](https://arxiv.org/html/2604.00594v2)

### 16. Create and archive with as little AI as possible

From the same weighing: create and archive are the least complex steps, and much of them is mechanical. Create already
runs without AI when the acceptance criteria are not to be formulated, and archive when the spec cannot be archived
yet. The goal is that AI is used only for what needs judgment: formulating criteria, resolving a merge conflict,
and that everything else is done by scripts.

### 17. Aide as a Mac app

From looking at how [T3 Code](https://t3.codes/) is installed: on a Mac, Aide is installed like any other app, with
`brew install --cask aide` or a `.dmg` from GitHub Releases. Today it takes a git clone, `install-all.sh` and
`dashboard/install.sh`. On its first start the app does what those scripts do. It installs the scripts, the skills
and the rules, shows which AI tools are installed and logged in, and adds the first project. Then it updates itself.

How T3 Code does it ([source](https://github.com/pingdotgg/t3code)):

- **The app:** Electron, built with `electron-builder` into a `.dmg` and a `.zip`. The server is inside the app and
  runs on Electron's own Node, so the user needs no Node installed.
- **Signing:** GitHub Actions signs with a Developer ID certificate and notarises with an Apple API key. Without
  those secrets the app is built unsigned.
- **Updates:** `electron-updater`, from GitHub Releases, checked at start and on a timer.
- **Homebrew:** the cask is in Homebrew's own collection (`Homebrew/homebrew-cask`), marked `auto_updates`. T3 Code
  itself only publishes the releases.
- **A service at login:** not the app's job. Its command line installs it (`t3 service install`), as launchd on a
  Mac and systemd on Linux. The app runs the server only while it is open.

What it would mean for Aide:

- **Electron, with Bun inside the app.** Electron because Aide also runs on Linux. The dashboard cannot run on Node
  as it is: `Bun.serve`, `Bun.spawn` and `Bun.build` are used in the server, the runs and the merge. The app
  therefore carries the `bun` program, about 60 MB, and starts the dashboard with it, as `dashboard/serve.sh` does.
- **Releases with a version.** Today the board installs from main with Deploy. A Mac app is updated by releases
  instead. The two can live side by side: a machine Aide is developed on deploys from main, and other machines use
  the app.
- **An Apple Developer account**, at 99 dollars a year, for macOS to open the app without a warning. Without it, the
  app can be opened only with right-click and Open, which is enough for one's own machines.
- **The board's host keeps its service.** A machine that runs the queue around the clock keeps the launchd service;
  the app is for the person at the machine.

It is too large for one spec. A split:

1. The app, with Bun inside it, which starts the dashboard and opens it in a window.
2. The first start: install the scripts, skills and rules, find the AI tools, add a project.
3. Releases: a version number, a signed and notarised build on GitHub Releases, updates, and a Homebrew cask.

### 18. A run that reaches only its own repository

From [sandcastle](https://github.com/mattpocock/sandcastle), which runs each coding agent in a container on a branch
of its own and merges its commits back. A step on the board runs the AI tool as the user, with `bypassPermissions`:
every command it runs can read and write the whole home directory (SSH keys, the GitHub login, other projects'
`.env` files, the specs repository, the dashboard's own files) and reach the whole network. A command that goes
wrong, or that text in a README or an issue talks a run into, can do anything the user can. The risk is the
machine's, whoever owns the repository.

Two ways to narrow it:

- **a. The AI tool's own sandbox.** Claude Code can confine the commands it runs with macOS's own sandbox: writes only
  inside the working directory, network only to allowed domains. Codex has `workspace-write`. A setting per run in
  place of `bypassPermissions`, with no Docker; what has to be tried out is every place a project's tests write or
  fetch from, each of which must be allowed. It could be turned on per project, leaving Aide out until its own suite
  is known to pass inside it.
- **b. A container per run, as sandcastle does.** Only the worktree is mounted; the AI tool gets its own token
  (`claude setup-token`) and no SSH keys or GitHub login, and the runner outside commits, pushes and merges as today.
  The strongest boundary, at the cost of Docker or Podman on the serving host, an image per project, dependencies
  built inside the container rather than linked in, and Aide's own suite, which assumes macOS, behaving differently
  on Linux. [container-use](https://github.com/dagger/container-use) does the same through an MCP server, built on
  Dagger: each agent gets a container on a branch of its own, and its commands and logs can be read afterwards.

Neither keeps a run from damaging or reading its own repository, or from sending what it reads out, unless the
network is narrowed too.

Option a is in place for every step: Claude steps in Claude Code's sandbox, Codex and OpenCode turns in srt with the
network cut to a fixed list of hosts. Each has a fixed deny list of credentials and the board's secrets, and a list of what
runs outside the sandbox that a step may read but not write; the runner's and the merge's
own git run no hooks, and the runner's own git in a worktree uses the git directory recorded when it was cut
(`dashboard/docs/the-runner.md`, "What a step can reach"). What is left:

- A Codex or OpenCode turn can read its own login, which srt has to leave readable for the tool itself.
- The main checkouts' working trees, the step's own project's included, which a step can still read and write; a
  file the board or the runner reads from there (a project's own `.claude/` settings, `.mcp.json`) is not protected.
- The main checkouts' git directories, apart from their hooks and settings: a step can still move a checkout's `HEAD`
  or refs (and so the commit a scheduled job's prompt is read from), or swap a worktree's git directory for a link.
- The network, which is still open to Claude steps.
- The runner's own test run, which executes what the step wrote outside the sandbox, with the denied paths
  reachable. Only b closes this.

### 20. A spec's states, separate from its run's

A tidy-up rather than a feature. The states a row shows have grown one at a time and overlap: Ready and Idle mean
the same thing, "Stopped" names both a job the user stopped and a step that ended without finishing, and a
cancelled step wears Stopped's amber badge while the state filter counts it as Failed. Now that how a run is going
is shown mainly on the Running page, the Specs page needs only the spec's own state.

The proposed model:

- **Open**, the spec is being worked on, and is either:
  - **Idle:** nothing runs, and the next phase waits for the user to press it (today's Ready).
  - **Active:** something is happening to it, and it is Waiting (queued, or waiting on a spec it depends on),
    Running, Stopped (the board stopped it on purpose and says what must be settled: red tests, another spec
    changing the same files, unticked acceptance criteria) or Failed (something went wrong).
- **Archived**
- **Closed**

The Specs page shows the top level alone: Open (Idle or Active), Archived and Closed. Waiting, Running, Stopped and
Failed are shown on the Running page.

Open question: where a step the user cancelled belongs.

- **a. Stopped.** It shows that someone stopped it on purpose, at the cost of Stopped no longer meaning only that
  the board stopped it.
- **b. Idle.** Nothing needs fixing and the spec stands where it stood before the step, at the cost of a cancelled
  spec looking the same as one never started.

### 21. Named profiles for the AI and the step settings

From the user's wish to save choices once instead of setting them phase by phase. Today there is one table of
models per step, under Settings → Models per phase, and a spec can change the model of any of its phases. A profile is a named
set of those choices, such as "Standard", "Cheap" or "Thorough", saved once and chosen for a project or a single
spec.

What a profile could hold:

- **The AI and model for each step:** the table Settings → Models per phase has today, which becomes the profile "Standard".
- **The step settings:** acceptance ticking, AI formulation, criteria checks and choosing an approach, and the ones
  fixed in code today: whether the review runs, how many rounds red tests get, and the time limit. A "Quick"
  profile could then run Sonnet without plan review or code review, and a "Thorough" one Opus with every check on.

Open questions:

- Whether a profile is chosen per project, per spec, or both, with the spec's own choice winning.
- Whether profiles by field (frontend, backend, cloud, AI, embedded) are worth having. As instructions they add
  little to what a project's own CLAUDE.md, AGENTS.md and rules already say. As checks that run, such as a browser
  check for a frontend change, they could catch defects; that is the part to start from, and only once a project
  shows the need.

A proposal from 2026-11-14 for the AI part of a profile:

- **A profile holds one ordered list per grade.** Each line is a provider and a model. A step chooses one profile,
  as it chooses one provider today; the board takes the list for the grade the analysis set, and the list for
  MEDIUM when there is none, which is every step before the analysis is done. A single provider and model is a
  profile of one line, so today's settings keep working.

  | Grade  | Line 1                  | Line 2                | Line 3              |
  | ------ | ----------------------- | --------------------- | ------------------- |
  | LOW    | Claude Personal · Opus  | Claude Capra · Opus   | Codex · gpt-6.1-sol |
  | MEDIUM | Claude Personal · Opus  | Claude Capra · Opus   | Codex · gpt-6.1-sol |
  | HIGH   | Claude Personal · Fable | Claude Capra · Fable  | Codex · gpt-6-astra |

  LOW and MEDIUM are separate lists even while they hold the same lines, so either can change alone once a
  measurement shows a lighter model holds for LOW.
- **The lines after the first are where a step goes** when a provider is out of room, as idea 32 describes.
- **The row says what was chosen,** such as "HIGH → Fable on Claude Personal".

Open in this proposal: whether a profile may mix tools on one list, and whether Review and Verify take a profile too.

**Model and effort recommendations from the spec.** Before a step starts, a model could recommend a model and
effort from the spec's available documents, with a short reason:

- Before Analyze: the full description and acceptance criteria.
- After Analyze: also the codebase analysis, affected code and complexity grade.
- Before Implement: also the solution plan.

The recommendation uses the spec rather than a short chat message, and stays within the profile's allowed choices.
An uncertain recommendation keeps the configured choice, and an explicit choice by the person wins. Start by
recording recommendations without changing what runs; replay archived specs to compare quality, cost and elapsed
time before allowing automatic choices. A cheap recommendation alone does not prove that a cheaper model can do
the work. The existing replay criteria remain the bar for changing defaults.

The [Ben AI Model Selector video](https://www.youtube.com/watch?v=_ioUbQftxBc) and its downloadable plugin are
references for the recommendation and confirmation interaction; the plugin's short prompt excerpts do not replace
the spec as the basis for Aide's choice.

What research on routing between models found, from the weighing behind idea 15:

- **What works learns from its own history.** [Agent-as-a-Router](https://www.alphaxiv.org/abs/2606.22902) chooses
  from how the most similar earlier tasks went, and [Cursor Router](https://cursor.com/docs/cursor-router) is trained
  on real requests; no single model was best at every kind of coding task.
- **The products route mostly to save money.** [RouteLLM](https://www.lmsys.org/blog/2024-07-01-routellm/) kept 95 %
  of the strong model's quality with a quarter of the calls; Claude Code's `opusplan` plans with Opus and carries out
  with Sonnet. For Aide the value is the other way round: a hard spec not implemented by too
  weak a model.
- A grade that only raises the choice keeps the risk low: a stronger model takes the hard specs, and a wrong grade
  never gives a weaker one than today.

Sources:

- Routing between models:
  - [Agent-as-a-Router: Agentic Model Routing for Coding Tasks](https://www.alphaxiv.org/abs/2606.22902)
  - [Triage: Routing Software Engineering Tasks to Cost-Effective LLM Tiers via Code Quality Signals](https://arxiv.org/pdf/2604.07494)
  - [Dynamic Model Routing and Cascading for Efficient LLM Inference: A Survey](https://arxiv.org/pdf/2603.04445)
  - [RouteLLM: An Open-Source Framework for Cost-Effective LLM Routing](https://www.lmsys.org/blog/2024-07-01-routellm/)
  - [Best AI Model for Coding Agents in 2026: A Routing Guide](https://www.augmentcode.com/guides/ai-model-routing-guide)
- The products:
  - [Cursor Router](https://cursor.com/docs/cursor-router)
  - [I Tested Whether Cursor's Auto Mode Actually Picks the Right Model](https://dev.to/nedcodes/i-tested-whether-cursors-auto-mode-actually-picks-the-right-model-20ml)
  - [About Copilot auto model selection](https://docs.github.com/en/copilot/concepts/models/auto-model-selection)
  - [Why Copilot's Auto Mode for AI Models Ignores Your Actual Task](https://visualstudiomagazine.com/articles/2026/02/06/why-copilots-auto-mode-for-ai-models-ignores-your-actual-task.aspx)
  - [Claude Code model configuration, with `opusplan`](https://code.claude.com/docs/en/model-config)

Ideas 13 and 14 are what a profile could later carry: a flow for the kind of task and a way to run a step.

### 22. An analysis and a plan that are easier to read

From Andrej Karpathy's [post](https://x.com/karpathy/status/2105819303471976479) on making what an AI writes easier
to understand, and a colleague's plans written with as many diagrams as possible. `2-analysis.md` and
`3-solution.md` are where the AI writes the long passages a person has to read and understand, so that is where it
would help most. Two ways, which can be taken together:

- **Simplified technical English:** ASD-STE100, the controlled English of aerospace maintenance manuals, about 80%
  of the way to the full standard.
- **Diagrams:** a small Mermaid diagram in the analysis and the plan, such as the files a change touches or a flow
  before and after. Mermaid is plain text in the Markdown, so the files read as well for an AI as they do today.

What it could take:

- **The writing rules, not the dictionary:** short sentences (at most 20 words in an instruction, 25 in a
  description), the active voice, one word for one thing, and one topic in each sentence. The approved dictionary of
  about 900 words is left out, since words like branch, worktree and merging would have to be declared as technical
  names one by one.
- **The analyze step first:** the rules added to what the analyze step writes, and a few specs compared before and
  after, before they are used anywhere else.
- **Diagrams drawn on the spec page:** the analyze step asks for one where a picture says more than the text, and
  the spec page draws Mermaid, which it shows as a code block today.

Open questions:

- Whether the board's error sentences (`dashboard/docs/error-sentences.md`) and the documentation take the same
  rules afterwards; both already follow some of them.

### 23. An agent that tries the criteria in a browser before a person ticks them

From GitHub Next and Microsoft Research's [PDD Kit](https://x.com/GitHubNext/status/2112936525457740139), compared
in `docs/COMPARISON.md`: what a proof cannot cover, it checks with tests and with agents that use a browser or the
screen. Aide checks an implementation with the tests implement writes, the review after it, and last a person
ticking each acceptance criterion. Criteria about what a page shows or does are often the ones a person has to try
by hand, or mark Not yet.

An agent between the tests and the person could open the test server a held-back spec offers, try each criterion
in a browser, and note on its row what it saw, so the person starts from that rather than from nothing. The
person still ticks: the agent's note is evidence, not a tick.

The [Universe presentation](https://githubnext.com/talks/whats-next-with-github-next/#proof-driven-development)
describes a Verus proof, tests for the parts taken on trust, and an LLM review for gaps. It does not explain how a
browser agent tries criteria. The [project write-up](https://githubnext.com/projects/pdd-kit/) illustrates login
verification in a Rust app and lists browser and computer-use agents among the empirical checks. Those checks
provide evidence, not proof. For Aide, the useful distinction is to record what was tried, what was observed and
what remains unchecked; the person still decides whether the criterion is met.

Open questions:

- How a browser agent selects actions and records evidence for each criterion; the published material does not
  specify that mechanism.
- Which criteria the agent may try, since a criterion about an email, a deploy or another machine cannot be tried
  in a browser on the test server.
- What it costs per spec, and whether it runs for every held-back spec or only on request.

**A first step, measured rather than judged.** From [Anton](https://github.com/Ramgopalbhat10/anton-v2) (2026-10-31), a personal coding agent whose
agent checks its own change in a browser before it finishes: it opens the app, takes screenshots and has a vision
model describe them. Aide has no layout tests by choice, and its browser tests check what a page does, not how it
looks, so a page that is wider than a phone passes every test and is found by a person.

The idea: once an implement has changed a page, the runner opens that page at phone width and at desktop width and
looks for any element whose right edge runs past the screen's. That is measured, not judged, so no model is needed
and the answer is the same every time. It is not a layout test either: it is tied to no page or markup, it holds
for every page, and it is run once on the change rather than kept in the suite.

A vision model, as Anton uses, could later look for what cannot be measured, such as overlapping or unreadable
text, but only if the measured check alone lets too much through.

Open questions for the first step:

- How the runner knows which pages a change touched, and how it reaches them with data on them.
- Whether an element past the edge sends the step back to the same session, as red tests do, or only notes it on
  the spec.

### 24. One spec in sections, each analysed and implemented in turn on one branch

From running the Skjera specs 19 to 25 as a chain joined by Depends on (2026-10-21), and the
[AI Coding Dictionary](https://www.aicodingdictionary.com/?term=spec), where a spec is work over several sessions
made of [tickets](https://www.aicodingdictionary.com/?term=ticket) that each fit one session. In a chain each spec
has its own description, branch, merge and ticking, and only the conversation that made the chain knows what the
whole is for: each analysis sees its own description and the code the specs before it merged, not the goal, the
decisions taken for all of them, or what the earlier analyses found. Nothing checks that the whole works.

The idea: one spec whose description holds the goal, the decisions and the criteria for the whole, and a section
for each part. The runner analyses and implements the sections in turn on the spec's one branch, each analysis
reading the whole description and what the sections before it found and built, so every session stays the size it
is today. One merge at the end, and the criteria for the whole ticked with it.

|                                    | A chain of specs today  | One spec in sections         |
| ---------------------------------- | ----------------------- | ---------------------------- |
| Description                        | One per spec            | One, with a section per part |
| Analyze and implement              | Per spec                | Per section, in turn         |
| Branch                             | One per spec            | One for the spec             |
| Merge, with the test suite on main | One per spec            | One at the end               |
| Order                              | Depends on, set by hand | The order of the sections    |

What it would cost: conflicts with main gather until the one merge, and a section that fails leaves the ones
before it on the branch with nothing in use, which the board would have to show plainly. The analysis files already
hold several rounds (`## Round N`), which a section each could use.

How to try it before building anything, with `scripts/replay_specs`, which leaves nothing behind in the real
repositories:

1. **The Skjera specs as they ran**, replayed as they are.
2. **The same specs as sections of one spec**, with a shared description, each replayed on what the one before it
   built rather than on the code from before it merged.

Then compare the analyses' cost, the judge's score, the original tests and how full each session's context got
(idea 15). The second round needs a chain mode in `scripts/replay_specs`, where each spec starts from the result of
the one before it. Two rounds of five or six specs cost roughly $80–150 and several hours on the serving host, from
the same usage limit as the board.

Where it stands (2026-10-31): parked until a feature is split into several specs again.

- **Time is no reason to build it.** In the two chains measured from their commits, most of the waiting was the
  next spec waiting for the one before it to have its criteria ticked: 1 h 28 min of 6 h 33 min for Aide 572–576,
  41 min of 2 h 36 min for Skjera 22–25. Clearing "Acceptance ticking required" removes that wait today. What
  sections would save beyond it is the merges in between, about half an hour in Aide and next to nothing in
  Skjera, against parts that could have run side by side having to run in turn.
- **Better results are the one possible gain left, and are unmeasured.** That is what the replay above would show.
- **Skjera 19–25 are the wrong specs for it.** They were separate items from an outstanding list, given Depends on
  only so they ran one at a time; 19, 20 and 21 ran side by side with commits by hand in between. Aide 572–576 are
  one planned clean-up in five parts and fit the idea, at roughly $215 and five hours for one round.
- **The next try writes the shared description first:** when a feature is next split into specs, its goal and
  decisions are written before the specs run, rather than reconstructed afterwards.

Specs in a group already share one branch and merge once (`dashboard/docs/landing.md`). What is left of the idea
is the shared description and the sections that read what the sections before them found.

**The idea seen as structure rather than saving.** A spec is the only level Aide has. Work that is planned in
JIRA has more: an epic, stories under it, and sub-tasks under those, and an issue key in a spec's title only names
the spec. Nothing in Aide says which specs belong under one story, what the story's goal and decisions are, or
which of its criteria the specs together cover. Skjera has these levels in its acceptance documents
(`docs/acceptance/` in the Skjera repository, kept as a table in Notion too):

| Level     | In Skjera                                          | Count |
| --------- | -------------------------------------------------- | ----- |
| Area      | ACC, STU, SITE, SIGN, MAIL, EXT, OPS               | 7     |
| Feature   | one file each, such as SIGN-06 "Max attendees"     | 87    |
| Criterion | numbered under its feature, such as SIGN-06 AC-3   | 581   |

The page "Fra Skjer til Skjera" adds a grouping across these: 36 items, each naming the features or criteria it
covers (for example "STU-13 AC-4–7"). Skjera's names are already unambiguous, so a spec could name the criteria it
covers by them. When work on Skjera starts again, it is the place to try this, since its criteria are already
grouped and numbered.

Open questions:

- **How many levels Aide needs:** one above the spec (a feature), or two (area and feature), with the 36-item list
  as a third grouping across them.
- **What the parent is:** a description and criteria only, with no steps of its own and its criteria ticked at the
  end, or an ordinary spec with steps that overlaps the work of the specs under it.
- **Where the criteria live as the source:** in the spec's description, in markdown files in the project as in
  Skjera, or in an external tracker.
- **How the specs under a parent run:** as a group on one branch, or one by one like sub-tasks.
- **Whether JIRA is read at all:** issue keys in titles as today, or fetching issues and sub-tasks, which needs an
  integration Aide does not have.

### 25. A plain way to run agents Aide has no support of its own for

From looking at [T3 Code](https://github.com/pingdotgg/t3code) (2026-10-29), which adds agents such as Devin, Cline
and Kimi through the [Agent Client Protocol](https://agentclientprotocol.com/) (ACP): one protocol over stdin and
stdout between a client and any agent that speaks it. The [list of agents](https://agentclientprotocol.com/overview/agents)
runs to some fifty, Cursor, Gemini CLI and Kiro among them.

Where the four AIs Aide runs stand:

- **OpenCode** and **Copilot** speak it themselves (`opencode acp`, `copilot --acp`, the latter a preview).
- **Claude Code** and **Codex** do not. The ACP project keeps adapters for them (`claude-agent-acp`, `codex-acp`),
  which neither Anthropic nor OpenAI stands behind.

Why it does not replace how Aide runs the four today: the protocol carries none of what the board reads from a step.

- **Tokens:** only how full the context is (`usage_update`'s `used` and `size`), not input, output and cache tokens.
- **Why a turn stopped:** `end_turn`, `max_tokens`, `max_turn_requests`, `refusal` or `cancelled`. Nothing says a
  usage limit was reached or when it resets, or that a model is at capacity.
- **The model:** not chosen when a session starts. Each agent offers its own settings for it.
- **Permissions:** the agent asks the client before each tool call, so the board would answer every request itself,
  in place of the sandbox and deny list a Claude step runs under today.

What is left could be a fifth, plain way to run a step, for an agent Aide has no support of its own for, with the
board showing less for it: no tokens per step, and a stop at a usage limit read as an ordinary failure.

Worth taking up when someone wants to run an agent outside the four, or when the protocol reports tokens and usage
limits.

### 27. Asking for work where the conversation already is

From looking at DeepSeek's [dsh-superagent](https://github.com/deepseek-ai/dsh-superagent-prototype) (2026-11-02),
a research prototype of a coding agent for one GitHub repository. It listens on GitHub and, optionally, a team chat.
When a person on an allowed list asks it for work, it opens a work item, runs it in its own agent session and
folder, and answers in the conversation the request came from, for example with a pull request. A web panel shows
only the items a person has to act on. Its stated aim is to take as little human attention as possible: it speaks
only when someone has to act or can use the result.

In Aide every spec starts on the board, and the board is where a person looks to see how a run went. The idea: a
spec could also start from where the work is already being discussed, such as a GitHub issue or a Slack thread, and
the run would answer there when it needs a person, when the spec is held back for its criteria to be ticked, and
when it has merged.

Open questions:

- Who may start a spec this way, and how the board knows which project the request belongs to.
- Whether the request becomes the spec's description as written, or a draft a person approves on the board first.
- Which of a run's events are worth a message, so the conversation does not fill up with status.

### 28. A rule or skill is kept only while it helps

From the paper on harness self-evolution ([arXiv 2610.34938](https://arxiv.org/abs/2610.34938)), passed on by
@mattpocockuk (2026-11-04), and a post by @Voxyz_ai (2026-11-01) saying that many installed skills change nothing,
because nobody compared them with running without the skill. A guide by @iiiichigo_chan (2026-11-05) adds when to
look: each piece of a harness is a bet on something the model cannot do alone, and a newer model can make the bet
obsolete. The paper's point: a change to an agent's rules or
tools needs a way to tell whether it helps on later tasks, and a way to revise or remove it when it does not.

Aide's rules and skills only grow. A rule is added after something goes wrong and stays, whether or not later runs
are better for it. Replay (`docs/REPLAY.md`) can already run archived specs with another version of the skills and
compare the results, but it is used to choose models, not to judge a rule. The idea: a change to a skill or rule
that is meant to change how steps run is replayed on archived specs with and without it, and one that makes no
difference is revised or taken out. When a step moves to a newer model, the rules already in place get the same
test: one is taken out on a branch, the archived specs are replayed, and it is deleted if nothing gets worse.

Anthropic's [Claude Cookbooks](https://github.com/anthropics/claude-cookbooks) provides reference examples for
[automated evaluation](https://github.com/anthropics/claude-cookbooks/blob/main/misc/building_evals.ipynb),
[cost optimization](https://github.com/anthropics/claude-cookbooks/tree/main/cost_optimization) and
[latency optimization](https://github.com/anthropics/claude-cookbooks/tree/main/latency_optimization).
Use these as references for evaluating rules and skills, and for comparing model, effort and workflow choices by
quality, cost and elapsed time together. The methods can inform Aide's existing replay; they do not require adopting
the examples' direct API integration.

Open questions:

- Which changes are worth a round. A round costs money and hours, and most rule changes are small.
- What counts as no difference, given that the measures in `docs/REPLAY.md` were set for choosing a model.
- Which rules already in place to take out first when the model changes, since replaying each one alone costs a round
  per rule.

### 29. A defect the review finds leaves a check behind

From two posts by @poteto: one (2026-11-01) on merging about 1,150 PRs in four days, where each defect the review
bot found became a lint rule, and one (2026-11-02) saying that adversarial reviews are mostly a waste of tokens next
to checks that run.

In Implement, the review reports defects and the implement session fixes them in one more turn
(`docs/AGENTS_AND_LOOPS.md`). The fix is made, but nothing stops the same kind of defect coming back in the next
spec, and the next review has to find it again. The idea: a defect the review finds is fixed together with a check
that catches it, such as a test, a lint rule or a code-health limit, and the check is shown red on the defect before
the fix makes it green. Over time the checks take over what the review keeps finding, and a review that finds
nothing new costs less than one that keeps finding the same things.

Open questions:

- Which defects deserve a check of their own, and which are one-off mistakes a test for the fix already covers.
- Where a check that is not a test lives, so it runs in every project Aide is installed in and not only in Aide.
- How the runner sees that the check was red before the fix, since the fix turn today only has to end green.

### 30. Claude steps through Managed Agents

From Anthropic's [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview), a service
that runs agent sessions and their tools in managed execution environments.

The idea: offer Managed Agents as another way to run a Claude step. The board would still own the spec, the queue,
acceptance checks and merging. It could reduce the work of keeping Claude processes and execution environments
running on the serving host, and let long-running steps continue independently of that host.

This is an option to investigate, not a decision to replace Claude Code. Its value depends on whether it reduces
maintenance while preserving the results and controls the board needs.

Open questions:

- Whether the existing skills, repository rules and review turns can run with the same behaviour.
- How repositories, dependencies, credentials and network access reach the environment, and how changes return
  for testing and merging.
- Whether tests that need local services can run there, or must still run on Aide's host.
- Whether events report enough to show progress, costs, tokens, stop reasons and usage limits accurately.
- How stopping, resuming and retrying sessions fits the queue without repeating work.
- Availability, API billing and total cost compared with the Claude accounts used today.

A first trial should use one archived spec and compare its result, cost and operational work with the existing
runner before any live spec uses it.

### 31. Try Modern Web Guidance on a web task

From Google's [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance), skills that fetch
web platform guidance for the task at hand, including browser compatibility, accessibility and performance.

The idea: try the guidance on one concrete web task before deciding whether to make it available more widely in
Aide projects. Dialogs, menus, tooltips, keyboard focus and forms are useful candidates: native HTML and CSS may
simplify an implementation while keeping it usable in the browsers the project supports.

Compare the same task with and without the guidance, checking behaviour, accessibility, code complexity and the
extra time and tokens. Guides can be searched and retrieved without installation, so the first trial need not
change the shared setup. This is a specific candidate for the skill evaluation in idea 28.

Open questions:

- Which task exposes a real weakness in the current implementation rather than just an opportunity to use a newer API.
- Which browsers and versions the project must support, and what fallbacks are needed.
- Whether the guidance improves the result while respecting the project's design and testing rules.
- Whether useful guidance should be consulted on request or installed as a shared skill.

### 32. Switching provider before a usage limit is reached

From the user's use of the same Claude subscriptions in Cowork and elsewhere outside the board, and from steps that
wait up to five hours for a usage limit to reset while another account has room. Today a step stopped on a usage
limit waits for the reset on the same provider; moving it to another one is a person's choice on the phase line.

The idea: the board moves a step to another provider itself, and does so before the account is empty, so some of it
is kept for work outside the board.

- **A reserve per provider,** such as 10 %. Before a step starts, a provider with less than its reserve left in any
  usage window, the five-hour or the weekly, is passed over for the next provider. The board already reads every
  Claude Code and Codex provider's usage each minute, at no cost to the subscription, and that reading includes use
  outside the board.
- **What moves a step on:** the reserve reached before it starts; and, starting the step again on the next provider,
  a usage limit reached, a model at capacity, or a model that needs credits the account does not have. Red tests and
  other failures do not: they are about the spec, not the AI.
- **Where it goes next** is the next line of the step's profile (idea 21), so nothing about the order is fixed in
  code. Without profiles, it would need a list of its own per phase.
- **A job stays on the provider it reached** until it is done; the next job starts from the top. When every provider
  is held, the step waits for the first reset, as it does today.
- **The row says why,** such as "Claude Personal under its reserve, started on Claude Capra".

Limits:

- The reserve is checked when a step starts. A running step is not stopped, and a long step on Opus or Fable can use
  several percent of the five-hour window, so the reserve needs a margin.
- A reading can be up to a minute old.
- A reading that fails leaves the provider in use, with the usage limit as the backstop.
- A step started again on another provider starts from the beginning: its session belongs to the first login.

### 33. Domain Specific / Standard Agents

From Justin Schroeder's work at Standard Agents: explore assistants dedicated to a narrow task, each with its own
model, instructions, tools, context and execution rules, which other assistants can call. The goal for Aide is to
find where a reusable specialist improves reliability or cost compared with the existing skills and step sessions.
Specialisation need not mean training a model; it can mean testing and improving the complete combination around it.

Standard Agents publishes an open specification and a Builder product for this approach. Its examples include an
assistant that categorises and prioritises GitHub issues, and a customer-service assistant that calls billing,
returns and order specialists. These are implementation examples, not independent evidence of better results.
GEPA is related research on improving prompts through measured trials; it does not establish that a team of
specialists outperforms a general-purpose assistant.

Before adopting the approach, compare the same bounded task with and without a specialist, measuring correctness,
cost and failures. Keep the model, tools and task examples recorded so the comparison can be repeated.

References:

- [Why Domain-specific Agents Are the Future — Justin Schroeder](https://www.youtube.com/watch?v=wIPr9GmLRaQ)
- [Interview: Bridging the Gap Between AI Builders and Domain Experts, with transcript](https://home.mlops.community/public/videos/bridging-the-gap-between-ai-builders-and-domain-experts)
- [Standard Agents Builder — product and demonstrations](https://standardagents.ai/)
- [Standard Agent Specification — open specification](https://standardagentspec.org/)
- [Code examples, including GitHub issue triage and composition](https://standardagentspec.org/0.2.0/getting-started/examples/)
- [Available runtimes](https://standardagentspec.org/runtimes/)
- [GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning](https://arxiv.org/abs/2507.19457)

### 35. Claude Ship on a project that lands through pull requests

From [Introducing Claude Ship](https://claude.com/resources/articles/introducing-claude-ship) (Nov 23, 2026), and
from Skjera moving from pushing to main to pull requests.

With `codeLanding: pr` Aide pushes a step's branch, opens a pull request and leaves it there: review, fixes and
approval happen on GitHub, outside Aide. Claude Ship works on exactly that pull request:

- **Code Review** reviews it and posts its findings.
- **PR Steward** fixes failing checks, merge conflicts and review findings on the branch. It never approves or merges.
- **Claude Approvals** approves or asks for a person by a policy file in the repository, and can run in observe-only
  mode first.

The idea: use Claude Ship on Skjera's pull requests, after trying it on `aide-sandbox`, which is set up to look like
Skjera:

1. `codeLanding: pr` in its manifest.
2. A CI workflow that runs its tests on every pull request, since PR Steward acts on failing checks.
3. The repository where the Claude organisation's GitHub connection reaches it, as Skjera's will.

Then run a few specs through it with Approvals in observe-only mode.

What the trial should answer:

- What Code Review finds that the implement step's own review and verification did not.
- Whether PR Steward pushing to the branch conflicts with an Aide step on the same branch, such as an implement after
  Reopen.
- What it costs per pull request, since Claude Ship is billed on tokens.

How it would be built into Aide, in steps, each taken only when the one before shows it is needed:

1. **Nothing changes in Aide.** This is the trial. Aide already opens the pull request, Claude Ship works on it on
   GitHub, and the row reads "pull request waiting" until it merges. The one thing to check: with `--push pr` the
   pull request opens after implement, so PR Steward may push to the branch while the spec waits for its criteria to
   be ticked. An archive, or an implement after Reopen, then has to take those commits from origin, or its push is
   refused or PR Steward's work is lost.
2. **The row shows what Claude Ship is doing.** The row reads the pull request's state with `gh`, as it already reads
   whether the branch has merged: review findings, PR Steward at work, approved, or waiting for a person. If the
   trial shows that PR Steward and an Aide step can collide, Aide also takes the branch from origin before each step,
   or waits while PR Steward is at work.
3. **Claude Ship replaces parts of Aide, where the trial shows it pays.** A project using it may leave out the
   implement step's own review and verification, if Code Review finds at least as much, so the review is not done and
   paid for twice. And a pull request Claude Approvals has approved may merge itself through GitHub's auto-merge, so
   a project on pull requests needs as little attention as one using Merge.

A project that lands on its default branch through Merge, as Aide does, keeps Merge: it has the test gate and the
repair sessions, and there is no pull request for Claude Ship to work on.

Limits: Claude Ship needs a Team or Enterprise plan and a repository on GitHub, and is not offered with Zero Data
Retention, the HIPAA configuration or customer-managed keys. PR Steward and Claude Approvals are in beta.

### 36. A pull request that shows the criteria it touches and the tests that prove them

From [The End of Code Review](https://www.youtube.com/watch?v=UA3qEfR11zM) by Kent C. Dodds (Nov 24, 2026), and from
Skjera moving from pushing to main to pull requests.

Dodds' point: agents write more code than a person can read, and adding more review bots does not change that. The
person should review the intent, and something else should show that the code holds to it. In Aide the intent is
the acceptance criteria, but a pull request today carries only the commit message. Whoever reviews it sees neither
the criteria nor the tests that cover them, and has to read the diff.

Skjera already keeps its criteria as a lasting catalogue of its own:

- One file per feature under `docs/acceptance`, where each criterion has an id such as SIGN-06 AC-3, its text in
  EARS, a manual test written as Given/When/Then, and an "Automated:" line naming the tests that cover it.
- A test plan in Notion with one row per criterion, saying whether it is covered by a unit test, a browser test or a
  manual test.
- Test names that carry the catalogue id, such as "(SIGN-06 AC-1)".

What is missing is the link from a change to that catalogue. Nothing tells the reviewer which criteria a pull
request adds, changes or relies on, or which of them need testing by hand again.

The idea, for a project that keeps such a catalogue:

1. **The project says where its catalogue is**, in settings kept outside its repository, since Skjera has no
   `.aide` folder. A project without a catalogue works as today.
2. **Analyze links each spec criterion to the catalogue**, such as "AC-3 → STU-01 AC-5, changed" or "new:
   SIGN-17 AC-1", and the plan review checks that every criterion has its link. The link goes one way, from the
   private spec to the catalogue, and nothing in the project names the spec.
3. **Implement updates the catalogue** — a criterion's text, its manual test and its "Automated:" line — and names
   tests by the catalogue id. Where a criterion is a rule over many inputs, its test can be a property test (fast-check
   for TypeScript).
4. **The runner checks the proof.** The tests for every new or changed criterion are red without the change and green
   with it. No model is involved, so the answer is the same every time.
5. **The pull request lists the criteria it touches**, split into new, changed and relied on, each with its tests,
   their result and whether it needs testing by hand, linked to its file under `docs/acceptance`. It is written in
   the project's own words, without naming Aide or the spec.

Testing by hand stays in the project's own test rounds, and the pull request's list is what the tester reads. Having
Aide mark a changed criterion as untested in the Notion test plan is left until the list has been tried.

A first trial needs no change to Aide: write the list by hand on Skjera's first pull request and see whether the
reviewer can do without reading the diff.

Open questions:

- Implement puts the spec criterion's id in a test's name today (`acPrefix`, `core/scripts/aide-ac-prefix`), and
  the board reads those names to show which test covers which criterion. In a project with a catalogue the test
  takes the catalogue id instead, and the board finds its way back through the link in the analysis.
- The criteria must be the person's own. When the create step fills in missing criteria and acceptance ticking is
  turned off, the list shows what an agent wrote that nobody read.
- How a property test's random inputs stay repeatable in Merge and CI, so a red result can be run again.

### 37. Cancel reaches work an agent started outside the machine

From [Are We Ready?](https://www.youtube.com/watch?v=gEiM4HBtPAU) (Agentic AI Foundation, Nov 26,
2026): whoever runs an agent must be able to stop it, and stopping it must take back what it was allowed to do.

Cancel on the board sends `SIGTERM` to the job's whole process group on the serving host. It cannot stop work the
agent started elsewhere, such as a background task on an MCP server, and no step does that today. Worth taking up
when a step gets an MCP server that runs tasks of its own: Cancel then has to stop those tasks too, or the board has
to say that it could not.
