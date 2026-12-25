# AI Support Matrix

## Table of contents

- [Supported versions](#supported-versions)
- [Fidelity levels](#fidelity-levels)
- [Where the Aide pieces end up](#where-the-aide-pieces-end-up)
- [Current models](#current-models)
- [Cross-tool capabilities](#cross-tool-capabilities)
- [Open follow-up items](#open-follow-up-items)
- [Configuration overview](#configuration-overview)
- [Claude Code](#claude-code)
- [GitHub Copilot](#github-copilot)
- [Codex CLI](#codex-cli)
- [OpenCode](#opencode)
- [Antigravity](#antigravity)
- [Installation](#installation)
- [See also](#see-also)

---

Overview of which AI tools we support, which versions have been verified,
and which configuration files each tool reads.

**Update this document** when you upgrade a tool or discover new/changed config support.


## Supported versions

| Tool               | Version | Last verified | Status       |
|--------------------|---------|---------------|--------------|
| Claude Code        | 2.1.358 | 2026-12-25    | ✅ Supported |
| GitHub Copilot CLI | 1.0.129 | 2026-12-25    | ✅ Supported |
| Codex CLI          | 0.180.0 | 2026-12-25    | ✅ Supported |
| OpenCode           | 2.6.7   | 2026-12-25    | ✅ Supported |
| Antigravity CLI    | 1.6.4   | 2026-12-25    | ✅ Supported |

**The Version and Last verified columns are stamped from probing — do not
edit them by hand.** Run:

```bash
scripts/stamp-versions
```

It asks each CLI (`claude --version` etc.) and writes what the tool
actually reports; a tool that is not on PATH keeps its old row.

---

## Fidelity levels

Yes/no hides the difference that matters: WHO guarantees that a piece is
followed. Every cell in the next table carries one of these grades:

| Grade               | Meaning                                                                    | Guaranteed by         |
|---------------------|----------------------------------------------------------------------------|-----------------------|
| **E — Enforced**    | The tool mechanically enforces it (a hook blocks, config is applied)       | The tool              |
| **H — Heuristic**   | A tool feature usually triggers it (skill activation on description match) | The tool, best-effort |
| **I — Instruction** | Plain text the model usually follows — nothing checks it                   | The model             |
| **—**               | Does not land in this tool at all                                          | Nobody                |

An **I** is not worthless — most of Aide IS instructions — but an I that
everyone believed was an E is how rules break silently.

---

## Where the Aide pieces end up

| Aide piece                                                      | Claude Code                                    | Copilot                                              | Codex                                                                                                                                                                                 | OpenCode                                                       |
|-----------------------------------------------------------------|------------------------------------------------|------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------|
| Rules (git, testing, communication, …)                          | **E** — auto-loaded from `~/.claude/rules/`    | **I** — text in `~/.copilot/copilot-instructions.md` | **I** — text in `~/.codex/AGENTS.md`                                                                                                                                                  | **I** — text in `~/.config/opencode/AGENTS.md`                 |
| Skills (`/aide-to-pdf`, `/aide-explore`, …)                     | **H** — native, activated on description match | **H** — read from `~/.agents/skills/`                | **H** — read from `~/.agents/skills/`                                                                                                                                                 | **H** — scanned in `~/.agents/skills/` and `~/.claude/skills/` |
| Hooks (markdownlint, `git add .` block, watch-mode block, Stop) | **E** — `git add .` and watch-mode blocks only | **—**                                                | **E** — via `~/.codex/hooks.json` (verified live against 0.147.0; needs one-time hook trust, which `codex exec` keeps through thread start and resume since 0.141)                    | **—**                                                          |
| Spec steps (create → … → archive)                               | **E** — the board runs it                      | **—**                                                | **E** — the board runs it                                                                                                                                                             | **E** — the board runs it                                      |

Antigravity gets: rules **I**, as text in
`~/.gemini/config/rules/aide-rules-*.md`; skills **H**, read in place from
`~/.agents/skills/`; no hooks; spec steps **E**, run by the board.

Verified hands-on against Copilot CLI 1.0.79 (`copilot skill list`,
2026-08-13): personal skills are read from `~/.agents/skills/` — **not**
`~/.claude/skills/` anymore (a probe skill placed only there was not listed).
Project-level `.claude/skills/` is still read. The copilot and codex
installers both install `core/skills/` to `~/.agents/skills/` via
`core/scripts/_install-skills.sh`; each skill is listed once, no duplication.

The Agent Skills standard that these skills follow is governed by the
Agentic AI Foundation, a neutral body that also holds MCP. The
specification at <https://agentskills.io/specification> defines the
frontmatter fields; the allowlist test follows it.

Skill frontmatter beyond `name`/`description` follows an additive-only
policy (spec 71 in aide-specs): only Claude Code extras whose absence
costs a nicety, never a guarantee (`effort`, `argument-hint`), enforced by
an allowlist test. See the frontmatter table in the ai-tools reference.

---

## Current models

| Tool               | Default / recommended model                                                                                                                           |
|--------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| Claude Code        | Claude Fable 5.1 (default Fable, v2.1.257); Opus 5.6 (`claude-opus-5-6`) and Sonnet 5.6 (`claude-sonnet-5-6`), what `opus` and `sonnet` name from v2.1.354; Claude Haiku 5.5 (`claude-haiku-5-5`, default Haiku, v2.1.293) |
| GitHub Copilot CLI | `auto` (chooses itself); Claude Fable 5.1, Sonnet 5, Haiku 5.5, GPT-6 Astra and GPT-5.6 available                                                     |
| OpenAI Codex CLI   | GPT-6.3 Astra (`gpt-6.3-astra`, first in the catalogue on 0.179.0)                                                                                    |
| OpenCode           | None of its own: every model is its provider's, named `provider/model`                                                                                |
| Antigravity CLI    | Gemini 4 Hydrogen at four efforts (`gemini-4-hydrogen-low`, `-medium`, `-high`, `-xhigh`), signed in with a Google account                           |

Release dates and history are in the [news log](./AI_NEWS_LOG.md).

## Cross-tool capabilities

All three tools have skills, stable hooks, subagents and a plan/analysis mode.

- **Claude Code:** native binary, `/ultrareview` (cloud-based code review), `/code-review`, `/goal`, plugins from `.zip`/URL, conditional/defer hooks, Windows without Git Bash
- **GitHub Copilot CLI:** BYOK + local models (`COPILOT_OFFLINE`), remote control of sessions, enterprise-managed plugins via a `.github-private` repo, `gh skill` for portable skills, `/security-review`, HTTP hooks
- **OpenAI Codex CLI:** stable hooks, `/goal` workflows as the default, `codex marketplace add`, `codex doctor`, Amazon Bedrock support

## Open follow-up items

- ⏳ **The Copilot cells that need a real model call are unverified:** repo `AGENTS.md` and project-level `.claude/agents/`, and the instructions files. The verified-stamped cells (skills and commands, read with `copilot skill list`) hold. Finish the sweep when a model call can be made from this machine.
- The `effort` frontmatter on skills is in use (`medium`/`high`/`xhigh`) — Claude Code-specific.

---

## Configuration overview

Which files each tool reads automatically:

| File/directory                              |    Claude Code    |               Copilot                |                    Codex                    |
|---------------------------------------------|:-----------------:|:------------------------------------:|:-------------------------------------------:|
| `CLAUDE.md`                                 |    ✅ primary     |      ✅ read (verified 1.0.116)      | ✅ fallback, set by Aide (verified 0.171.0) |
| `AGENTS.md`                                 |    ✅ fallback    |               ✅ read                |        ✅ primary (verified 0.147.0)        |
| `.claude/rules/*.md`                        |  ✅ auto-include  |    ✅ read (confirmed v1.0.89-5)     |                      —                      |
| `.claude/skills/`                           | ✅ native skills  |      ✅ read (verified 1.0.79)       |                      —                      |
| `.github/skills/`                           |         —         |  ✅ native skills (verified 1.0.79)  |                      —                      |
| `.agents/skills/`                           |         —         |      ✅ read (verified 1.0.79)       |         ✅ read (verified 0.147.0)          |
| `~/.agents/skills/`                         |         —         | ✅ personal skills (verified 1.0.79) |                   ✅ read                   |
| `~/.copilot/skills/`                        |         —         |           ✅ global skills           |                      —                      |
| `.claude/commands/*.md`                     | ✅ slash commands | ✅ read as skills (verified 1.0.79)  |                      —                      |
| `.claude/agents/*.md`                       |     ✅ agents     |               ✅ read                |                      —                      |
| `.claude/settings.json`                     |  ✅ MCP + hooks   |                  —                   |                      —                      |
| `.github/copilot-instructions.md`           |         —         |              ✅ primary              |                      —                      |
| `.github/instructions/**/*.instructions.md` |         —         |           ✅ path-specific           |                      —                      |
| `~/.copilot/copilot-instructions.md`        |         —         |              ✅ global               |                      —                      |
| `~/.codex/AGENTS.md`                        |         —         |                  —                   |        ✅ global (verified 0.147.0)         |
| `~/.codex/config.toml`                      |         —         |                  —                   |          ✅ MCP (verified 0.147.0)          |

> ⚠️ **The Copilot `.claude/agents` row needs re-verification.** The skills and
> commands rows are verified against CLI 1.0.79 (2026-08-13): project-level
> `.claude/skills/` and `.claude/commands/` are still read; personal skills come from
> `~/.agents/skills/`, and `~/.claude/skills/` and `~/.claude/commands/` are no longer
> read. `.claude/rules/*.md` is confirmed by the Copilot CLI's own v1.0.89-5
> changelog. The agents row has not been re-verified — see
> [Open follow-up items](#open-follow-up-items).
>
> Claude Code reads `AGENTS.md` only in a folder with no `CLAUDE.md` (since
> 2.1.277), and not when it runs through Bedrock, Vertex or Foundry.
>
> Codex reads a project's `CLAUDE.md` only where the project has no `AGENTS.md`:
> Aide's Codex installer sets `project_doc_fallback_filenames = ["CLAUDE.md"]` in
> `~/.codex/config.toml`. Without it Codex reads no `CLAUDE.md` (both verified
> 0.171.0 with `codex exec` in a folder holding only a `CLAUDE.md`).
>
> Codex reads at most 32768 bytes of a project's `AGENTS.md` files together and
> drops the rest without saying so. Aide's Codex installer raises that to 65536
> with `project_doc_max_bytes` (verified 0.172.0).

---

## Claude Code

**Version and last verified:** see [Supported versions](#supported-versions)

### Instruction files (read automatically)

| File                  | Description                                        |
|-----------------------|----------------------------------------------------|
| `CLAUDE.md`           | Primary instruction file — read at startup         |
| `~/.claude/CLAUDE.md` | Global instruction file (user level)               |
| `.claude/rules/*.md`  | Rule files — **automatically included** in context |

`/code-review` also follows a `REVIEW.md` in the repository root (v2.1.333). It reads the file from the
default branch, not from the working tree, so a change to it takes effect only once it is merged. From v2.1.334
a local review also follows a `REVIEW.md` in each folder above a committed change. Aide ships no `REVIEW.md`.

### Configuration

| File                        | Description                                       |
|-----------------------------|---------------------------------------------------|
| `.claude/settings.json`     | MCP servers, hooks, permissions                   |
| `.claude/skills/*/SKILL.md` | Native skills (activated by Claude automatically) |
| `.claude/commands/*.md`     | Slash commands (`/command`)                       |
| `.claude/agents/*.md`       | Custom agents (can be called with the Agent tool) |

### Features

- **Skills:** Activated automatically based on the context of the request
- **Slash commands:** The user types `/command`, Claude executes it
- **Agents:** Specialized sub-agents for parallel tasks
- **MCP:** Support for MCP servers via `settings.json`
- **MCP elicitation in `claude -p`:** the client tells a server it accepts
  elicitation (form and url), then answers every request with
  `{"action":"cancel"}` at once, so the tool gets a refusal and the run
  goes on (verified 2.1.310). `aide-run-spec` therefore does not deny
  elicitation: no headless run waits for an answer.
- **MCP capabilities, each at its own stage (2026-11-24):** skills shipped
  by an MCP server are generally available in Claude Code (2.1.353); Tasks (a server works in the
  background) and Elicitation (a server asks the user through a form or a
  link) are generally available; file uploads to a server are not out yet.
  The plan decides when each reaches an account. Elicitation being
  generally available does not change the `claude -p` behaviour above.
- **Code Mode:** experimental and off by default, turned on with
  `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` in the shell or in the user's
  settings, never in a project's. It needs an interactive session, so no
  step on the board runs in it. Its JavaScript and that code's file, web
  and MCP calls run outside the sandbox. The docs promise no lower cost
  or context use. Aide does not turn it on.
- **Sandbox in a headless step:** `aide-run-spec` passes `--settings` with
  `sandbox.enabled`, `failIfUnavailable: true` (2.1.316),
  `allowUnsandboxedCommands: false`,
  `autoAllowBashIfSandboxed: true`, `filesystem.allowWrite` of `~/` and the
  temporary directories, `network.allowLocalBinding: true`, and a fixed deny
  list as `denyRead`, `denyWrite` and `Read(...)`/`Edit(...)` deny rules
  (`core/scripts/lib/run-spec/setup/sandbox.sh`). Checked on 2.1.310:
  - the sandbox confines shell commands only; the file tools follow
    permission rules, and a `deny` rule wins over a global `allow`;
  - a `Read(...)` deny rule also covers some Bash commands, such as `cat
    .env`, but not a script that opens the file, so the sandbox's
    `denyRead` is what keeps a shell command out (best-practices page,
    2026-12-03);
  - a permission rule must start `~/` or `//`; one that starts with a single
    `/` is read relative to the settings file and denies nothing;
  - `Write(...)` rules are not used for files; `Edit(...)` covers every
    tool that writes;
  - a symlink to a denied path is denied as well;
  - Chromium cannot start inside it (`bootstrap_check_in … Permission
    denied`); `network.allowMachLookup` does not help, since it allows
    looking a service up, not registering one.
- **Hooks:** Pre/post hooks for tool calls via `settings.json`. In a `-p`
  run, a call that would ask for permission is denied unless a
  `PermissionRequest` hook answers `allow` (verified 2.1.331). Aide
  installs no such hook. From 2.1.335 an `Interrupt` hook fires when a
  turn is interrupted, and says who stopped it; Aide installs none.
- **Auto mode in a headless run (2.1.337):** a `claude -p` run in auto
  mode ends with `is_error: true` and exit 1 when auto mode could not
  check an action. No board run starts in auto mode. The details are in
  the `ai-tools-reference` skill, "Unchecked actions, background skills
  and hook metadata".
- **`mv` in accept edits mode (2.1.340):** `acceptEdits` asks before every
  `mv`, so a `-p` run in that mode has it denied without an allow rule
  such as `Bash(mv *)`. No step prompt asks for `mv`, and a step on
  `bypassPermissions` is not affected. The details, with the compiled
  binaries of 2.1.339 and the 64 KB frontmatter limit, are in the
  `ai-tools-reference` skill, "`mv` in acceptEdits, compiled binaries and
  auto mode".
- **A second Claude login (2.1.347):** with `CLAUDE_CONFIG_DIR` set,
  `~/.claude` instructions no longer load, so the second login's folder
  needs `CLAUDE.md` and `rules` from `~/.claude`, as
  `dashboard/docs/running-specs.md` describes. From 2.1.341 `claude -p`
  also stops before continuing a session another account made, unless
  passed `--allow-account-switch`, which the runner does not pass (rolling
  out).
- **Sandbox and settings (2.1.341 to 2.1.353):** sandboxed commands no
  longer read saved SSH and cloud logins; `autoAllowBashIfSandboxed` does
  not approve in auto mode; shell startup files run in an empty folder;
  `git status`, `diff` and `log` ask first in some folders. The details,
  with the new settings and hook fields, are in the `ai-tools-reference`
  skill, "Accounts, the sandbox and settings".
- **Remote MCP servers as connectors (2.1.335):** `claude mcp add --web`
  adds one as a claude.ai connector, on paid plans. A step on the board
  does not load claude.ai connectors (`ENABLE_CLAUDEAI_MCP_SERVERS=false`).
- **Plugins in a headless first start (2.1.335):** a plugin fetched during
  the first `claude -p` start may not load until a later start. Board
  steps run where the plugins are already installed.
- **Auto-apply edits:** Can be configured to write files without confirmation
- **Claude Ship (beta, 2026-11-23):** Code Review, PR Steward and Claude
  Approvals working on a GitHub pull request. `/ship` in Claude Code
  pushes the branch, opens the pull request and works on review findings
  and failing checks. Aide does not use it: Merge on the board tests and
  merges a branch itself.

### Output and commands Aide reads

Each was read off the tool's own output, at the version named.

- `claude -p --output-format stream-json` is refused without `--verbose`;
  `--output-format json` prints one object, at the end (2.1.233).
- `--name` sets the session's display name, written into its session
  file, and `claude --resume <name>` finds the session by it, in `-p`
  stream-json mode too (2.1.308).
- The result event's `modelUsage` is the session's total, keyed by model,
  in camelCase; the flat `usage` block is the last turn's alone (2.1.x).
- `claude -p /model` and `claude -p /usage` answer from Claude Code and
  the account and run no model (0 turns, $0). For `/model`, the stream
  starts with hook events, then the `system`/`init` event whose `model`
  is the id the model resolves to, then the `result` naming it as Claude
  Code shows it; an unknown model is answered with the asked string
  (2.1.288).
- `claude auth status` prints JSON with a `loggedIn` boolean.

### Implementation

```text
core/implementations/claude-code/
├── INSTALL.md
├── README.md
├── hooks.json                  ← the two command-rule hooks, merged into ~/.claude/settings.json
└── install.sh / uninstall.sh   ← global install: ~/.claude/skills/, ~/.claude/rules/, hooks, shared scripts
```

---

## GitHub Copilot

**Version and last verified:** see [Supported versions](#supported-versions)

### Instruction files (read automatically)

| File                                        | Description                                |
|---------------------------------------------|--------------------------------------------|
| `.github/copilot-instructions.md`           | Repository-wide instructions — primary     |
| `.github/instructions/**/*.instructions.md` | Path-specific instructions                 |
| `~/.copilot/copilot-instructions.md`        | Global user instructions                   |
| `CLAUDE.md`                                 | Also read (compatibility with Claude Code) |
| `AGENTS.md`                                 | Also read                                  |

**Important:** Copilot additionally reads the `.claude/` structure:

> ⚠️ **The `.claude/agents/` row needs re-verification.** The `.claude/skills/` and
> `.claude/commands/` rows are verified against CLI 1.0.79 (2026-08-13). `.claude/rules/*.md`
> is confirmed by the Copilot CLI's own v1.0.89-5 changelog. The agents row has not been
> re-checked. See [Open follow-up items](#open-follow-up-items).

| File                    | Description                                                 |
|-------------------------|-------------------------------------------------------------|
| `.claude/skills/`       | Agent skills — read automatically (verified against 1.0.79) |
| `.claude/commands/*.md` | Read as skills by the Copilot CLI (verified against 1.0.79) |
| `.claude/agents/*.md`   | Custom agents — read by the Copilot CLI                     |
| `.claude/rules/*.md`    | Rule files — read by the Copilot CLI (confirmed v1.0.89-5)  |

**Skills (native Copilot locations):**

| File                           | Description                                         |
|--------------------------------|-----------------------------------------------------|
| `.github/skills/*/SKILL.md`    | Repo-specific skills (Copilot's native location)    |
| `.agents/skills/*/SKILL.md`    | Repo-specific skills (shared standard with Codex)   |
| `~/.agents/skills/*/SKILL.md`  | Personal skills (Aide installs `core/skills/` here) |
| `~/.copilot/skills/*/SKILL.md` | Global skills (shared across projects)              |

Aide installs its skills in `~/.agents/skills/`, which Copilot reads, so nothing is copied into a project's `.github/skills/`.

### Features

- **Slash commands** — reads the personal skills from `~/.agents/skills/` (e.g. `/aide-explore`)
- **Headless mode** — `copilot -p` runs a prompt with no one at the keyboard.
  What its sandbox, approvals and extensions do there from 1.0.117 is in
  the `ai-tools-reference` skill, "Sandbox, approvals and `-p`". From
  1.0.120 it no longer exits before the final reply when a background
  agent finishes, and `-p --silent` prints only the main agent's reply.
  From 1.0.121 it reports a background agent's failure before exiting,
  and Ctrl+C or SIGTERM during startup exits 130 or 143 instead of 1.
- **Skill budget:** from 1.0.123 Copilot warns when skill information is
  shortened to fit the prompt budget; `SKILL_CHAR_BUDGET` raises it.
  Whether Aide's skills reach it has not been checked.
- **Project `.copilot/` folder:** from 1.0.129, in a trusted workspace,
  Copilot loads skills from `.copilot/skills/` and MCP servers from
  `.copilot/mcp-config.json`. Aide writes neither.
- **Sandbox and settings (1.0.124 to 1.0.129):** sandbox filesystem rules
  per operating system; no host SSH agent and a separate `GH_CONFIG_DIR`
  in the sandbox (`sandbox.auth.gh` signs `gh` in); a malformed
  `settings.json` fails a non-interactive run; an empty final answer no
  longer does; Agent Plugins 1.1. The details are in the
  `ai-tools-reference` skill, "Sandbox, approvals and `-p`".
- **No child processes:** from 1.0.118, `COPILOT_ALLOW_PROCESS_SPAWN=0`
  stops Copilot from launching shell commands, Git or any other process.
  Aide does not set it.
- **Hooks and folder trust:** from 1.0.119 hooks from installed plugins
  run in a folder that is not trusted, while a repository's own hooks
  still need folder trust. Aide installs no Copilot hooks or plugins.
- **MCP:** Support via the GitHub MCP server

### Installation into target projects

`install.sh` installs globally:

- `AGENTS.md` — becomes `~/.copilot/copilot-instructions.md`.
- The skills — go to `~/.agents/skills/` (shared with Codex).
- The shared scripts — end up in `~/.local/bin/`.

The projects therefore need no Copilot config of their own.

### Implementation

```text
core/implementations/copilot/
└── install.sh / uninstall.sh ← installs core/AGENTS.md → ~/.copilot/copilot-instructions.md

(The instruction file is generated to core/AGENTS.md by core/scripts/build-agents-md.sh)
```

---

## Codex CLI

**Version and last verified:** see [Supported versions](#supported-versions)

### Instruction files (read automatically)

| File                               | Description                                                                                                                      |
|------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| `AGENTS.md` (`~/.codex/AGENTS.md`) | Primary instruction file (installed from `core/AGENTS.md`)                                                                       |
| `CLAUDE.md`                        | Read where the project has no `AGENTS.md`, through `project_doc_fallback_filenames`, which the installer sets (verified 0.171.0) |

### Configuration

| File                   | Description                            |
|------------------------|----------------------------------------|
| `~/.codex/config.toml` | Global config: execPolicy, MCP servers |

### Features

- **Aide skills** — read from `~/.agents/skills/`, where the installer puts `core/skills/`.
  Codex shows the model only each skill's name unless
  `features.omit_skill_descriptions` is false, which the installer sets
  (verified 0.179.0)
- **MCP:** Support via `~/.codex/config.toml`. From 0.172.0 an optional
  stdio server with a cached tool list starts on its first tool call, and
  from 0.173.0 MCP connections are shared by default
- **Hooks:** installed to `~/.codex/hooks.json`. From 0.173.0 a
  synchronous command or MCP tool hook can set `onFailure` to `block`;
  Aide's hooks do not, so a hook that crashes lets the command through
- **Parallel execution** — can work on several tasks at once
- **Sandbox in a headless step:** `aide-run-spec` starts every Codex turn
  inside srt (`@anthropic-ai/sandbox-runtime` 0.0.83), always with
  `--dangerously-bypass-approvals-and-sandbox`. Checked on 2026-11-23:
  - Codex's own sandbox cannot start inside srt. Every command fails with
    `sandbox_apply: Operation not permitted`, and Codex still exits 0.
  - Codex reaches its provider only when srt lets it use the macOS
    certificate service (`enableWeakerNetworkIsolation`).
  - Codex's own `workspace-write` stops `git` in a worktree and cannot
    deny reading (0.164.0), which is why srt replaced it.
- **Resumed thread:** from 0.172.0 `codex exec resume` keeps the sandbox
  the thread started with. Every turn starts with Codex's own sandbox off,
  so a resumed turn passes the same flag.
- **Approvals in `codex exec`:** from 0.174.0 (release notes) it follows
  the approval policy in `config.toml`, and a resumed or forked thread
  keeps the one it was saved with. The bypass flag every step passes
  skips approvals, so no policy reaches a step.
- **`codex exec --json` and `resume`:** from 0.178.0 the stream carries
  `tool_call` items and marks a warning as an `error` item with
  `severity: "warning"`, and `exec resume` keeps the saved model and
  effort. The details are in the `ai-tools-reference` skill, "Headless
  runs (`codex exec`)".
- **`-c` and `--config`:** from 0.175.0 they are deprecated and take only
  legacy keys, and `codex cloud` and `codex apply` are removed. Aide
  passes `-c model_reasoning_effort=<level>` for a step with an effort,
  a key 0.179.0 still accepts, and calls neither command.

### Output and commands Aide reads

Each was read off the tool's own output, at the version named.

- `codex exec --json` prints `thread.started` (with the thread id), then
  `item.*` events, then a closing `turn.completed` with the usage block.
  An item names its kind in `type` (`{"id":"item_0","type":"agent_message","text":"ok"}`);
  `item_type` also appears in the binary's strings but not in the output
  (0.147.0–0.148.0).
- `codex exec` accepts `--sandbox read-only|workspace-write|danger-full-access`
  and `--dangerously-bypass-approvals-and-sandbox`; `--ask-for-approval`
  belongs to the interactive command only (0.147.0).
- `codex login status` prints one line and exits 0 when logged in.
- `codex debug models` prints one JSON object whose `models[]` carry
  `slug`, `display_name` and `visibility` (`list` or `hide`) (0.160.0).
- `codex app-server` speaks JSON-RPC, one object per line on stdin and
  stdout, and answers `account/rateLimits/read` from the account without
  running a model. It answers only while its stdin is open: closing stdin
  straight after writing ends it with no answer (0.159.3).

### Implementation

```text
core/implementations/codex/
├── config.toml                 ← sandbox + MCP
├── hooks/                      ← hooks.json + aide-*.sh, installed to ~/.codex/
├── install.sh / uninstall.sh   ← global install: ~/.codex/AGENTS.md, hooks, skills, shared scripts
├── mcp/                        ← MCP setup docs + *.toml snippets appended to ~/.codex/config.toml
└── README.md
```

---

## OpenCode

**Version and last verified:** see [Supported versions](#supported-versions)

OpenCode reaches a model through a PROVIDER rather than bringing its own,
so a model is named `provider/model`. A provider's models become available
in one of two ways:

- A hosted provider is logged in with `opencode auth login` (`/connect`
  inside OpenCode). The Claude Agent provider uses the machine's Claude
  Code login.
- A provider set up only in `opencode.json`, such as a local Ollama, needs
  no login: its models are listed from the config alone (2.4.1).

### Instruction files (read automatically)

| File                                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|----------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `AGENTS.md` (`~/.config/opencode/AGENTS.md`) | Global instruction file (installed from `core/AGENTS.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `~/.claude/CLAUDE.md`                        | OpenCode 1: read only when `~/.config/opencode/AGENTS.md` does not exist, so not where Aide is installed. OpenCode 2: not read                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `AGENTS.md` / `CLAUDE.md` in the project     | OpenCode 1: the first of `AGENTS.md`, `CLAUDE.md` and `CONTEXT.md` that exists wins, searched from the working directory up to the root. OpenCode 2: `AGENTS.md` only, every one up to the project root, combined with the global file (2.3.0). The installer adds `"CLAUDE.md"` to `instructions` in `~/.config/opencode/opencode.json`, a relative path searched up to the project root, so a project's `CLAUDE.md` is read too; there is no fallback, so where a project has both, both are read (verified 2.3.0 with `opencode run --standalone`) |

### Skills (read in place — nothing installed)

| Directory           | Description                                              |
|---------------------|----------------------------------------------------------|
| `~/.agents/skills/` | Scanned for `**/SKILL.md`, shared with Codex and Copilot |
| `~/.claude/skills/` | Scanned the same way, shared with Claude Code            |

OpenCode 2 also reads a project's skills, from `.opencode/skills/`,
`.claude/skills/` and `.agents/skills/`. It searches the working directory
and every folder above it, up to the filesystem root, not only up to the
project root. It finds project agents in `.opencode/agents/` the same way.
Its documentation gives the order in which skills are read:

- the global skills come first;
- then the folders from the farthest one toward the working directory;
- then the `skills` entries in the config.

A later skill with the same ID replaces an earlier one, so the nearest
folder wins. A git repository does not stop the search: a skill and an
agent placed in a folder above the repository were both found from inside
it (verified 2.4.2, 2026-11-29). This applies to skills and agents only.
For `AGENTS.md`, see the table above.

A skill is reached through a `skill` tool, by its ID, not as a slash
command. A board step is not a skill: every tool is told to read the step's
instructions file beside the runner, by its path.

In OpenCode 2 a skill's ID comes from its path under the scanned directory:
Aide's skills sit one folder deep, so `~/.agents/skills/aide-explore/SKILL.md`
is `aide-explore`. The frontmatter `name` is only the
label OpenCode shows, and a skill with no `description` is not offered to the
model at all. Aide's skills keep `name` equal to the folder and all carry a
description, which `core/tests/specs/unit/core/validation/rules/test_core_skills.py`
checks.

An agent is named differently from a skill: from 2.4.3 a markdown agent's
frontmatter `name`, when set, is the agent's ID, so adding or changing it
renames the agent ([release notes](https://github.com/anomalyco/opencode/releases/tag/v2.4.3)).
Without `name` the ID comes from the file name. Aide installs no OpenCode agents.

OpenCode 1 (checked against 1.19.0) does not use metadata to control
slash commands or automatic skill selection: an unknown frontmatter field
is ignored. OpenCode 2 does: a metadata key, or `disable-model-invocation:
true`, hides a skill from the model's list while it can still be loaded by
ID, and a prompt loads a skill by hand by mentioning it as `@skill-id`.
Aide's installed skills set neither, so both versions offer every one of
them to the model.

### Configuration

| File                               | Description                                   |
|------------------------------------|-----------------------------------------------|
| `~/.config/opencode/opencode.json` | Global config: providers, agents, permissions |

### Headless use

On OpenCode 1 (checked against 1.19.0), `opencode run --format json`
reads the prompt from stdin and prints one JSON event per line; OpenCode
2's CLI page documents none of these flags. Its flags:

- `--agent plan` — on 1.19.0 it denies file edits except Markdown plan
  files in `.opencode/plans/` in the project and in `plans/` under
  OpenCode's data directory, and it does not restrict shell commands. On
  its own it is therefore not read-only, so for the `plan` and `default`
  permission modes `core/scripts/lib/run-spec/setup/safety-flags.sh` also
  passes `OPENCODE_CONFIG_CONTENT` denying `edit`, `bash` and `task`, both
  for every agent and for the plan agent itself. That config outranks the
  project's `opencode.json`, but a project's rule for one agent outranks a
  general rule, hence both levels. The plan agent is left with glob, grep,
  read, skill, todowrite, webfetch and websearch (verified 1.19.0).
  OpenCode 2's plan agent likewise may write plan files and leaves shell
  commands to the permission config. `opencode debug agents --standalone`
  prints each agent's resolved rules without calling a model, with `bash`
  and `task` named `shell` and `subagent`; under the config above the plan
  agent's last matching rule denies edit, shell and subagent and allows
  the read tools (verified 2.4.1). From 2.6.0 every local session also has
  the cross-session tools `opencode_session_create`, `_prompt`,
  `_interrupt`, `_move` and `_rename`, which start, steer or change another
  session that these rules do not bind; the config denies them by tool id, and OpenCode
  hides a tool whose id is denied for every resource (verified 2.6.3). A
  test asks the installed OpenCode the same question when it is 2.4.2 or
  later, and skips on an older one.
- Web-fetch approvals — from 2.4.2 a new "Always allow" for a web fetch is
  stored for that one site, not for every fetch; grants stored before 2.4.2
  are kept as they were. Only a person grants one: the config Aide passes
  has no `webfetch` rule, and an `opencode run` turn never answers an ask.
- `--agent build` — the default.
- `--standalone` — OpenCode 2 runs a background service (`opencode serve
  --service`), and `opencode run` hands the turn to it unless told
  otherwise. The service never sees the turn's environment, so
  `OPENCODE_CONFIG_CONTENT` and a provider's login set for the turn are
  ignored: under the deny above, a plan turn ran a shell command through
  the service and was stopped with `--standalone` (verified 2.3.0). The
  runner and the merge's repair session pass it on every OpenCode turn.
- `--auto` — additionally answers what it would otherwise ask about.
- `--session <id>` — continues a session.

The `error` event carries the error's name in `.error.name` and its
sentence in `.error.data.message` on 1.18.31, and `.error.type` and
`.error.message` on 2.2.6; the runner reads both. `opencode run` kept
Aide's rules in 17 plan turns started up to six at a time, while
`opencode debug agents` at times answered before reading
`OPENCODE_CONFIG_CONTENT` (2.4.4).

MCP elicitation: `opencode run` does not tell a server it accepts
elicitation (its `initialize` sends only `roots`), so a server that
follows the MCP spec never asks, and the run never waits for an answer
(verified 1.19.0).

### Changes in 2.4.0

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.0). None
of these names is used by Aide, which installs no OpenCode plugin or MCP
server:

- The GitHub Copilot provider reads `COPILOT_GITHUB_TOKEN`, or an OAuth
  login, and no longer `GITHUB_TOKEN`.
- An MCP server without a `protocol` setting is tried on the newest MCP
  protocol first, then the legacy handshake. `protocol: "legacy"` on a
  server skips the probe.
- A plugin written to follow a version (`name@latest`, a version range, a
  Git branch) is checked at startup and every 24 hours and updated in
  place. A bare name or an exact version is not.
- Right after startup the SDK's model and provider endpoints answer with
  what has loaded so far, so a list can be empty or partial until the
  plugins have loaded.
- `experimental_image_generate` is now `generate_image`, and the Code Mode
  paths `tools.opencode.session_rename` and `session_move` are now
  `tools.opencode.session.rename` and `.move`.
- Automations: an agent can schedule a prompt, script or shell command to
  run later, on a timer, a cron schedule or an MCP event. `"automations":
  false` in the config turns them off, and `aide-run-spec` and the merge's
  repair session pass it in `OPENCODE_CONFIG_CONTENT` on every OpenCode
  turn: an automation would run after the turn had ended and outside its
  boundaries. 2.3.2 accepts the
  key.

### Changes in 2.4.4

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.4). The
runner reads none of the renamed or removed names (checked 2026-12-03):

- The `recommended_api` flag is gone: each model's recommended API from
  `models.dev` is on by default. Aide never set the flag.
- The shell result field `outputPath` is now `fullOutputPath`, and long
  shell output keeps both its start and its end when it is cut.
- Managed policy gains `experimental.tool.auto` and
  `experimental.permission.save`. While a managed shell deny policy is
  active, a shell command OpenCode cannot parse must be asked about, and
  `opencode run --auto` respects approval policies marked
  `metadata.required`. Aide sets no managed policy.
- A plugin's `session.http.request` hook can answer a model request
  itself by setting `event.response`, and versioned MCP skills run
  without asking by default. Aide installs no OpenCode plugin or MCP
  server.

### Changes in 2.4.5

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.5):

- With no default model configured, `opencode run` without `--model`
  uses the model of the most recent session, and a session keeps the
  model it last ran on. A step runs on OpenCode only through a model
  choice that names a model, and the runner and the merge's repair
  session pass `--model` on every OpenCode turn (checked 2026-12-05).
- An MCP server's tools stay listed when its connection drops, and the
  next call reconnects. A new session starts from each server's saved
  tool list instead of waiting for the server. A server that is gone (a
  missing command, or a URL answering 404 or 410) is dropped instead of
  retried. The `mcp_resilience` flag is removed. Aide installs no
  OpenCode MCP server.
- `compatibility.requireSignature` decides whether thinking streamed
  without a signature, from Anthropic-compatible endpoints such as GLM
  and DeepSeek, is kept across turns. Aide sets it nowhere.
- A `.opencode` folder inside the global config folder
  (`~/.config/opencode/.opencode`) is now loaded. Aide installs nothing
  there.

### Changes in 2.4.6

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.4.6):

- A subagent prompt automation can name its own `model`. Every turn the
  runner starts turns automations off (`"automations": false`).
- The managed policy action `experimental.server.pair` turns off pairing
  links, paired sessions, requests from outside the machine and remote
  tunnels. Aide sets no managed policy, and every turn runs with
  `--standalone`.
- The experimental `model_speeds` flag, `/speed`, `/fast` and the speed
  selector are removed. Aide used none of them (checked 2026-12-09).
- The `read` tool reads audio and video files on Gemini's native APIs.
  No step reads audio or video.

### Changes in 2.5.1

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.5.1):

- An OpenAI structured refusal ends the step as a content-filter result,
  shown as "Provider blocked the response", instead of as ordinary text.
  The runner reads no content-filter result of its own.

### Changes in 2.6.0

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.0):

- Cross-session tools are on by default in local sessions; what the
  runner denies is under "Headless use" above.
- Subagents may start subagents of their own, two levels deep, and the
  `general` agent may start them.
- A foreground `shell` call waits at most 10 minutes before it moves to
  the background. A step's own test run can therefore end in the
  background; an implement ends only on the test run the runner makes
  itself afterwards.
- Claude models above 432k tokens are capped at 432,000 on every
  provider, Claude Agent subscriptions included, and compact near
  367,200. On direct OpenAI API keys GPT-6.1 and later Sol and Terra are
  capped at 500,000 input tokens and older ones at 272,000. The config
  can turn the caps off.
- Skills from connected MCP servers (`<server>:<skill>`) are on without a
  flag. Aide installs no OpenCode MCP server.
- `model`, `default_agent`, `compaction`, `tool_output`, `media`,
  `warming` and `agents` sent by OpenCode Console apply automatically;
  user and project config override them.

### Changes in 2.6.4

[Source](https://github.com/anomalyco/opencode/releases/tag/v2.6.4).
Newer than the version under "Supported versions":

- Persistent shells are cancelled when `opencode run` exits, so a
  command a step left running in the background ends with the turn.
- Pipe-backed shell commands run with non-interactive defaults:
  `TERM=dumb`, `NO_COLOR=1`, an empty `COLORTERM`, `cat` as pager,
  `GIT_TERMINAL_PROMPT=0`, `GIT_EDITOR=false`, `GIT_SEQUENCE_EDITOR=false`,
  `DEBIAN_FRONTEND=noninteractive` and quiet Cargo and pip flags. A
  `git commit` without a message or a `git rebase -i` fails instead of
  waiting for an editor. Hooks and variables set on the command line
  still override them.
- Long tool output, shell output and Code Mode `execute` output are cut
  from the middle, keeping the start and the end, with a marker naming
  the range left out and where the full output was saved.

---

## Antigravity

**Version and last verified:** see [Supported versions](#supported-versions)

Antigravity CLI (`agy`) is Google's agent for the Gemini models, and the
successor of Gemini CLI, which stopped serving personal Google accounts on
18 June 2026. Everything below was verified against 1.5.23 on 2026-12-03.

### Instruction files (read automatically)

| File                                             | Description                                                                                       |
|--------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `~/.gemini/config/rules/*.md`                    | Global rules; a file applies to every turn when its frontmatter says `trigger: always_on`         |
| `~/.gemini/GEMINI.md`, `~/.gemini/AGENTS.md`     | Global rules too, and their counterparts under `~/.gemini/config/`                                 |
| `AGENTS.md` / `GEMINI.md` in the project         | Read from the working directory up to the repository root                                         |

Each rule file is cut at 24,000 bytes, and all always-on rules share a
20,000-token budget. `core/AGENTS.md` is over the first, so the installer
writes it as `~/.gemini/config/rules/aide-rules-<n>.md`, one file per
top-level heading (`core/implementations/antigravity/_rules.sh`).

### Skills (read in place — nothing installed)

| Directory                                  | Description                                     |
|--------------------------------------------|-------------------------------------------------|
| `~/.agents/skills/`                        | Shared with Codex and Copilot                   |
| `~/.gemini/config/skills/`, `~/.gemini/skills/` | agy's own; a skill there wins over one of the same name |

### Sign-in

agy keeps its Google sign-in in the macOS login keychain, which no step
may read. When it believes it runs over SSH (`SSH_CONNECTION` set) it keeps
it in `~/.gemini/antigravity-cli/antigravity-oauth-token` instead. The
board signs in that way and runs every agy turn with `SSH_CONNECTION` set,
so a step is given that one file and no keychain. `agy models` exits 0
when signed in and 1 with "Please sign in" when not.

### Headless use

`-p`/`--print` takes the prompt as an argument only and does not read
stdin. The runner therefore starts `agy --input-format stream-json
--output-format stream-json` without `-p` and writes one
`{"event":"user","message":{"content":…}}` line; agy ends at end of input.
The merge's repair session uses `--print <prompt>`.

- Events: `init` (conversation id, model), `step_update` (one per step,
  with `text_delta` pieces, tool calls and the step's `usage`) and a last
  `result` (`status` `SUCCESS` or `ERROR`, `response`, `error`, `usage`).
- On a resumed conversation the `result`'s usage counts the whole
  conversation, so the runner sums the steps' usages instead. Thinking
  tokens are counted as output. agy names no price.
- `--conversation <id>` continues a conversation; `--model <id>` picks a
  model; `--add-dir` adds a directory.
- `--dangerously-skip-permissions` answers every approval. The runner
  passes it in every permission mode: srt is the boundary, as for Codex.
- `AGY_CLI_DISABLE_AUTO_UPDATE=true` stops agy updating itself on start;
  `upgrade-ai-tools` runs `agy update`.

Inside srt agy needs `allowPty` (its shell tool runs in a terminal),
`enableWeakerNetworkIsolation` (TLS through the macOS certificate
service), `googleapis.com` and `*.googleapis.com`, and write access to
`~/.gemini/antigravity-cli`, where it rewrites its own helper on every
start. Its settings, skills and rules folders stay denied for writing
(`core/scripts/lib/run-spec/setup/srt.sh` and `sandbox.sh`).

A spent quota ends the turn with an error naming `QUOTA_EXHAUSTED`,
`RESOURCE_EXHAUSTED` or 429, which the runner reads as a provider limit,
with `quotaResetTimeStamp` or `quotaResetDelay` as its reset. These names
come from Google's API and have not yet been seen from agy itself.

---

## Installation

Aide installs globally, not into each project: `./install-all.sh` runs
each `core/implementations/<ai>/install.sh`, and each one writes under the home
directory (`~/.claude/`, `~/.copilot/`, `~/.codex/`, `~/.config/opencode/`,
`~/.agents/skills/`, `~/.local/bin/`).

---

## Official sources

Check these when you update versions or wonder whether something has changed:

### Claude Code

- [Claude Code documentation](https://docs.anthropic.com/en/docs/claude-code/overview)
- [Claude Code settings (CLAUDE.md, rules, skills, MCP)](https://docs.anthropic.com/en/docs/claude-code/settings)
- [Claude Code skills](https://docs.anthropic.com/en/docs/claude-code/skills)

### GitHub Copilot

- [Custom instructions — all supported file types](https://docs.github.com/en/copilot/reference/custom-instructions-support)
- [Repository instructions (.github/copilot-instructions.md)](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)
- [Agent skills (.github/skills/, .claude/skills/)](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/create-skills)
- [Changelog: Copilot supports agent skills (2025-12-18)](https://github.blog/changelog/2025-12-18-github-copilot-now-supports-agent-skills/)

### Codex CLI

- [Codex CLI — GitHub repo and README](https://github.com/openai/codex)

### Agent Skills standard

- [Agent Skills specification](https://agentskills.io/specification) — the frontmatter fields the allowlist test follows
- [ClaudeDevs: the standard under the Agentic AI Foundation](https://x.com/ClaudeDevs/status/2113328526413996100) — the source for its governance

---

## See also

- [AI_NEWS_LOG.md](./AI_NEWS_LOG.md) — News log / research feed that feeds this matrix
- [core/implementations/claude-code/](../core/implementations/claude-code) — Claude Code implementation
- [core/implementations/copilot/](../core/implementations/copilot) — Copilot implementation
- [core/implementations/codex/](../core/implementations/codex) — Codex implementation
