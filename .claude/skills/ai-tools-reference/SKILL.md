---
name: ai-tools-reference
description: >-
  Verified configuration reference for three of the AI tools Aide supports:
  Claude Code, GitHub Copilot and OpenAI Codex (OpenCode only where noted). Covers instruction files,
  skill discovery paths, frontmatter field support, rules, agents, hooks,
  MCP and config formats, with a comparison matrix and source links.
  Use when: answering which tool reads which path, changing an installer,
  adding or moving a skill, checking frontmatter field support, updating
  the support matrix. Do NOT use for: news about new releases (use
  check-news), general web questions about the tools.
---

# AI tools reference

Verified configuration overview for all AI tools we support.
This file is the source of truth — don't guess, look it up here.

Last verified: 2026-03-28

## Table of contents

- [Cross-cutting standards](#cross-cutting-standards)
- [Claude Code](#claude-code)
- [GitHub Copilot](#github-copilot)
- [OpenAI Codex CLI](#openai-codex-cli)
- [Comparison](#comparison)
- [Sources](#sources)

---

## Cross-cutting standards

### Skills (SKILL.md)

Skills are a cross-cutting standard. All three tools read skills from
overlapping paths:

| Path                                | Claude Code |            Copilot            | Codex |
|-------------------------------------|:-----------:|:-----------------------------:|:-----:|
| `~/.claude/skills/<name>/SKILL.md`  |     yes     | no (dropped; verified 1.0.79) |  no   |
| `~/.copilot/skills/<name>/SKILL.md` |     no      |              yes              |  no   |
| `~/.agents/skills/<name>/SKILL.md`  |     no      |        yes (v1.0.11+)         |  yes  |
| `.claude/skills/<name>/SKILL.md`    |     yes     |              yes              |  no   |
| `.github/skills/<name>/SKILL.md`    |     no      |              yes              |  no   |
| `.agents/skills/<name>/SKILL.md`    |     no      |              yes              |  yes  |
| `.copilot/skills/<name>/SKILL.md`   |     no      |  yes (trusted, v1.0.129+)     |  no   |

**Format:** Folder with `SKILL.md` as the entry point. YAML frontmatter with
`name` and `description` (required). Markdown body with instructions.

**Frontmatter fields** (mapped 2026-08-13, spec 71 in aide-specs): the
[Agent Skills spec](https://agentskills.io/specification) defines exactly six
fields — `name`, `description`, `license`, `compatibility`, `metadata`,
`allowed-tools`. Tool support:

| Field                                                                |     Spec     |   Claude Code   | Copilot |  Codex  |
|----------------------------------------------------------------------|:------------:|:---------------:|:-------:|:-------:|
| `name`, `description`                                                |     yes      |       yes       |   yes   |   yes   |
| `license`                                                            |     yes      | accepted, inert |   yes   | ignored |
| `compatibility`, `metadata`                                          |     yes      | accepted, inert | ignored | ignored |
| `allowed-tools`                                                      | experimental |    enforced     |   yes   | ignored |
| `effort`, `argument-hint`                                            |      no      |       yes       | ignored | ignored |
| 12 more Claude Code fields (`model`, `context`, `hooks`, `paths`, …) |      no      |       yes       | ignored | ignored |

**Aide's policy (additive-only):** beyond the spec's six fields, skills may
only use Claude Code extras that degrade additively — a tool that ignores
them loses a nicety, never a guarantee. Today that is `effort` and
`argument-hint`. The allowlist is enforced by
`core/tests/specs/unit/core/validation/rules/test_core_skills.py`; behavior-critical
fields (`disable-model-invocation`, `user-invocable`, `context`, `hooks`)
are banned by default. Note: claude.ai uploads and the Skills API
**hard-error** on any non-spec field, so the skills cannot be uploaded there
as-is — a deliberate trade-off.

**Copilot no longer reads `~/.claude/commands/`** (verified against 1.0.79 with
a probe file, 2026-08-13 — it used to read them as skills). Project-level
`.claude/commands/*.md` IS still read as skills (same verification).

**Important for Aide:** `~/.claude/skills/` is read by Claude Code only —
the Copilot CLI stopped reading it (verified hands-on against 1.0.79 with a
probe skill, 2026-08-13). Copilot and Codex read the personal skills from
`~/.agents/skills/`, where the copilot and codex installers put `core/skills/`
via `core/scripts/_install-skills.sh`. Project-level `.claude/skills/` is
still read by the Copilot CLI (same verification).

### Instruction files

All tools have a project instruction file that is read automatically:

| Tool        | File                               | Global                               |
|-------------|------------------------------------|--------------------------------------|
| Claude Code | `CLAUDE.md` or `.claude/CLAUDE.md` | `~/.claude/CLAUDE.md`                |
| Copilot     | `.github/copilot-instructions.md`  | `~/.copilot/copilot-instructions.md` |
| Codex       | `AGENTS.md`                        | `~/.codex/AGENTS.md`                 |
| OpenCode    | `AGENTS.md`                        | `~/.config/opencode/AGENTS.md`       |

**Copilot also reads the others' files:** `AGENTS.md` in the repo
root and cwd (the CLI included), and `CLAUDE.md` in the repo root.

**Claude Code falls back to `AGENTS.md`** (v2.1.277): a project with no
`CLAUDE.md` has its `AGENTS.md` read instead — not yet on Bedrock, Vertex or
Foundry. A project that has a `CLAUDE.md` is read as before.
**Codex falls back to `CLAUDE.md`**: Aide's installer sets
`project_doc_fallback_filenames = ["CLAUDE.md"]` (verified 0.171.0). OpenCode 2
reads only `AGENTS.md`; Aide adds `"CLAUDE.md"` to `instructions` in its global
config, which reads it beside `AGENTS.md` too (verified 2.3.0). In a project the user owns, `AGENTS.md` holds the
instructions and `CLAUDE.md` holds `@AGENTS.md`; Aide writes neither file.

### Plugins as a way to install Aide

All four tools take plugins, and none can carry Aide's whole setup, so Aide
installs files instead (verified 2026-11-22):

| Tool        | A plugin can ship                         | Always-on rules                                        | Note                                                         |
|-------------|-------------------------------------------|--------------------------------------------------------|--------------------------------------------------------------|
| Claude Code | skills, hooks, agents, MCP, LSP, `bin/`   | no: a plugin `CLAUDE.md` is ignored, no `rules/`       | Hook `additionalContext` capped at 10,000 characters         |
| Codex       | skills, hooks, MCP, apps                  | no AGENTS.md text, no `config.toml` keys               | Install writes `config.toml`; plugin hooks need trust        |
| Copilot     | skills, agents, hooks, MCP, LSP, rules    | yes: `com.github.copilot/rules/` with `alwaysApply`    | A personal skill of the same name wins over the plugin's     |
| OpenCode    | TS module: skills, commands, system text  | yes, from code (`ctx.session.hook("context", ...)`)    | Still a `plugins` entry or a file in `~/.config/opencode/`   |

Claude Code, Codex and Copilot name a plugin's skills `plugin:skill`, so
`aide-explore` would be called by a new name. Plugins load headless in
`claude -p` (not `--bare`) and `copilot -p`; for `codex exec` and
`opencode run` it is not documented. From Claude Code v2.1.335 a plugin
fetched during a headless first start may not load until a later start. Revisit when Claude Code and Codex
plugins can ship always-on instructions (`docs/ROADMAP.md`, item 8).

---

## Claude Code

**Docs:** <https://code.claude.com/docs/>

### Configuration files

| File                | Path                                                         | Purpose                                                                                                                          |
|---------------------|--------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| CLAUDE.md           | `./CLAUDE.md`, `./.claude/CLAUDE.md`, `~/.claude/CLAUDE.md`  | Instructions                                                                                                                     |
| settings.json       | `.claude/settings.json`, `~/.claude/settings.json`           | Permissions, hooks, env                                                                                                          |
| settings.local.json | `.claude/settings.local.json`                                | Local overrides (gitignored)                                                                                                     |
| Skills              | `~/.claude/skills/<name>/SKILL.md`                           | Slash commands                                                                                                                   |
| claude.ai sync      | `syncClaudeAiSkills`, `syncClaudeAiPlugins` in settings.json | Skills and plugins enabled on claude.ai appear in terminal sessions beside `~/.claude/skills` (v2.1.275); `false` turns each off |
| Rules               | `~/.claude/rules/*.md`, `.claude/rules/*.md`                 | Automatically loaded rules                                                                                                       |
| Agents              | `~/.claude/agents/*.md`, `.claude/agents/*.md`               | Subagent definitions                                                                                                             |
| Commands            | `~/.claude/commands/*.md`                                    | Unified with skills (both create `/` commands)                                                                                   |
| MCP                 | `~/.claude/.mcp.json`, `.claude/.mcp.json`                   | MCP servers                                                                                                                      |
| Memory              | `~/.claude/projects/<project>/memory/`                       | Auto-memory                                                                                                                      |
| REVIEW.md           | `./REVIEW.md` on the default branch                          | What a local `/code-review` follows (v2.1.333); read from the default branch, not the working tree                               |
| Folder REVIEW.md    | `<folder>/REVIEW.md` above a committed change                | Followed by a local `/code-review` as well as the root one (v2.1.334)                                                            |

### Rules

Markdown files in `.claude/rules/` or `~/.claude/rules/`. Optional
YAML frontmatter with `paths` (glob or YAML list of globs) for
path-specific rules. Without `paths` they are always loaded at session start.

### Agents

Markdown with YAML frontmatter. Key fields: `name`, `description`,
`tools`, `model`, `skills`, `mcpServers`, `hooks`, `memory`, `isolation`.

### Hooks

Configured in settings.json. Events: `PreToolUse`, `PostToolUse`,
`UserPromptSubmit`, `Stop`, `SessionStart`, `SubagentStart`,
`CwdChanged`, `FileChanged`, `TaskCreated`, `StopFailure` and more.
Hook types: `command`, `http`, `mcp_tool`, `prompt`, `agent`. An
`mcp_tool` hook calls a tool on a configured MCP server and treats its
text output like a command hook's stdout.
Hooks support an `if` field with permission rule syntax, such as
`"Bash(git *)"`, to run a hook only for some calls of a tool. What the
pattern in parentheses is matched against depends on the tool:

- `Bash`, `PowerShell`, `Monitor`: the command.
- `Read`, `Edit`, `Write`, `NotebookEdit`: the file path. One `if` names
  one tool, so covering Edit and Write takes two handlers
  (`"Edit(*.ts)"` and `"Write(*.ts)"`).
- `Grep`, `Glob`: the call's pattern argument.
- Any other tool: its full name alone, with the input checked in the
  hook's script.

The match is best effort: a Bash command Claude Code cannot split into
subcommands runs the hook whatever the pattern, so a hard allow or deny
belongs in the permission rules, not in a hook. `if` works only on
`PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PermissionRequest`,
`PermissionDenied` and `PreSkillShellCommand`; on any other event the
hook does not run at all.

What happens when a hook fails or times out:

- `timeout` is in seconds. The default is 600 for `command`, `http` and
  `mcp_tool`, 30 for `prompt` and 60 for `agent`. On `UserPromptSubmit`
  the default is 30 for `command`, `http`, `mcp_tool` and `agent` alike.
- A `prompt` hook that answers `"ok": true` leaves the action as it
  would be without the hook: it is not an approval, and a permission
  prompt still appears.
- A failed or timed-out hook does not stop the action unless the hook
  sets `"onFailure": "block"`; then the failure counts as exit code 2.
  `onFailure` works on `command` and `http` hooks from v2.1.295, and on
  `mcp_tool` hooks from v2.1.328. It has no effect on `Stop`,
  `SubagentStop`, `TaskCompleted`, `TeammateIdle` or background hooks.
  An `mcp_tool` hook whose server restarts or keeps dropping the
  connection is retried, so it may run twice; with `"onFailure":
  "block"` the action is blocked when the retry fails too (v2.1.354).
  Aide installs no `mcp_tool` hook.
  This repo's push guard (`scripts/guard-push`) sets it, so a guard that
  crashes or times out stops the push. The hooks Aide installs into
  other projects do not, so a crash there lets the command through.

Exit code 2 means "stop, don't do this", and what it stops depends on
the event (hooks reference, "Exit code 2 behavior per event"):

- `PreToolUse` blocks the tool call, `UserPromptSubmit` the prompt.
- `Stop` and `SubagentStop` keep Claude or the subagent working, with the
  hook's stderr as the reason. A `continue: false` in the hook's JSON
  wins over exit code 2 there and ends the turn.
- `PostToolUse` shows stderr to Claude, since the tool already ran.
- `PermissionRequest` does not read exit code 2; it denies only through
  its `decision` object.
- Exit code 0 shows stderr to nobody but the debug log.

A `Stop` hook that keeps Claude working until a check passes:

```bash
#!/usr/bin/env bash
# Stop hook: refuse to finish while the check fails.
input=$(cat)
# Already continuing because of this hook: let it stop, or it loops.
[ "$(jq -r '.stop_hook_active' <<<"$input")" = true ] && exit 0
if ! out=$(scripts/check-docs 2>&1); then
  printf 'The docs check fails; fix it before finishing:\n%s\n' "$out" >&2
  exit 2
fi
```

`onFailure: "block"` does not apply to `Stop`: a `Stop` hook that crashes
lets Claude stop, so the check's own failure must come out as exit 2.

`ConfigChange` fires when a settings file, a managed policy file or a
skill file changes during a session. Its blocking decision (exit 2 or
`"decision": "block"`) stops only the reload that follows the change.
The file on disk keeps the change; undoing it takes an edit on disk and
a restart of each running session. On top of that:

- A `policy_settings` change cannot be blocked. The hook still fires, so
  it can log the change, but the decision is ignored.
- Server-managed settings that arrive or refresh do not run the hook.
- A blocked change shows no message to the person or to Claude, whether
  the reason came as `reason` or as stderr. Only the debug log has a
  line.

Aide installs no `ConfigChange` hook.

From v2.1.337 the MCP server details a hook receives carry `built_in`,
which Claude Desktop sets on its own servers. It says where a server
comes from, not what it may do: some built-in servers run commands or
control the computer. A hook that lets a call through because its
server is built in lets those through too. Aide installs no hook that
reads it.

Tool, permission and `Stop` hooks receive `model` and
`context_window.context_window_size` (v2.1.345). A `UserPromptSubmit`
hook's input carries `attachments`: the images and documents sent with
the prompt, with a file path for each image (v2.1.348). Aide's hooks read
neither.

Code Mode and refused calls (v2.1.328):

- Code Mode no longer runs `UserPromptSubmit` hooks on a script's
  output. Output that must be redacted is handled in a `PostToolUse`
  hook that returns `updatedToolOutput`.
- Managed `PostToolUse` hooks no longer fire for a call that was refused
  before it ran; `PostToolBatch` receives most of those calls, without
  marking them as refused.
- Aide installs no `UserPromptSubmit`, `mcp_tool` or managed hooks, so
  neither change touches it.

Code Mode from v2.1.329:

- A `PreToolUse` hook that fails or times out in Code Mode no longer
  refuses the call by default; a required check sets `"onFailure":
  "block"`. The push guard already does. Code Mode never runs under
  `-p`, so the runner is not affected.
- `Stop` and `SubagentStop` list a Monitor's script as `monitor`, not
  `shell`, in `background_tasks`. Nothing in Aide reads that field.

Matchers match the whole identifier, never a substring (v2.1.195): a
hyphenated name such as `mcp__brave-search` needs `mcp__brave-search__.*`
to cover every tool of that server. Aide's own matchers (`Edit|Write`,
`Bash`, `""`) name whole tools already — verified 2026-09-14.

### Headless runs (`-p`)

`--permission-prompts none` (v2.1.259) denies anything that would prompt
on a host nobody is watching; the permission mode still decides the rest.
Verified on 2.1.270: `-p` already does exactly this without the flag — a
tool that would prompt is denied and listed under `permission_denials`
either way — so `aide-run-spec` leaves it out of its argv on purpose.
`-p --resume <session-id>` continues a session the same run started.
A `PermissionRequest` hook fires in `-p` too: outside `dontAsk` and with
no permission host, a call that would prompt is denied unless such a hook
answers `allow` (verified on 2.1.331, 2026-11-24: a Bash call in
`default` mode was denied without the hook and ran with it). Aide
installs no `PermissionRequest` hook.
`defaultMode: "bypassPermissions"` is ignored in a project's
`.claude/settings.json` (v2.1.257), and the permission-modes page says
the same of `"auto"` — set either in user or managed settings. The
installer merges the command-rule hooks into `~/.claude/settings.json`,
but does not set `permissions.defaultMode`: the template in
`core/implementations/claude-code/settings.json` says `"default"`, but a
machine may hold `"auto"`, and a bare `claude -p` there starts in auto
mode (the dashboard's own `claude -p /usage` and `/model` do; they call
no tool).

The mode a `-p` run starts in is the first of: `--permission-mode` (or
`--dangerously-skip-permissions`), `permissions.defaultMode` in a
settings file, the built-in default. The built-in default for `-p` is
`default`, which the CLI shows as Manual and accepts as `manual`; a
terminal session starts in `auto` from v2.1.283. `--permission-mode
default` is accepted although `--help` no longer lists it, and an
unknown value is refused before any model call. `aide-run-spec` passes
`--permission-mode` on every Claude turn — the step, a resumed session,
the review — so no default reaches a queue run, and `--permission-mode`
outranks any `defaultMode`. The mode is the step's entry in the host's
`queue-config.json`, else the code's default (`acceptEdits`;
`bypassPermissions` for implement). It also passes `--add-dir` for each
root outside the project worktree. These are the only two flags it passes
that bear on permissions. Verified on 2.1.309, 2026-10-23: with no flag,
`system/init` reports `default` under `--setting-sources project` and
`auto` under user settings holding `"auto"`; `--permission-mode
acceptEdits` and `bypassPermissions` report the mode passed either way.

**Worktrees:** a `claude -p --worktree` run exits without removing its
worktree; the caller removes it with `git worktree remove`, after
`git worktree unlock` when it is locked. When a person exits an unnamed
`--worktree` session, Claude Code may remove the worktree it created, but
only when `git status` is clean and the worktree has no new commits.
Otherwise, and in a session named with `-n` or `/rename`, it asks first.
A subagent's or background session's worktree holding no work is removed
once it is older than `cleanupPeriodDays`. `aide-run-spec` passes no
`--worktree`: it creates its worktrees with git and removes them itself
(best-practices page, 2026-11-29).

Auto mode and v2.1.304 to v2.1.309, against a `-p` run:

- Auto mode as the default for Claude web, desktop and mobile (October
  2026): the apps only; no CLI default changes.
- v2.1.304: `/auto-mode-setup` is interactive and sets no mode. `rm -r`
  of a mounted drive or a top-level folder now gets the safety prompt,
  which `-p` denies in `acceptEdits` and `bypassPermissions` alike
  (release notes; not probed).
- v2.1.305, v2.1.306, v2.1.307, v2.1.308: no change to the mode or to
  which commands prompt in `-p`.
- v2.1.309: no change to the mode. `sed -i` gets the standard Bash
  prompt instead of counting as a file edit, so a step on `acceptEdits`
  is denied both `sed -i '' 's/a/b/' x.txt` and `sed -i.bak 's/a/b/'
  x.txt` on a file inside its working directory ("sed command requires
  approval", under `permission_denials`), while plain `sed 's/a/b/'
  x.txt` runs; the permission-modes page still lists `sed` among the
  commands `acceptEdits` approves. By the release notes, a wrapped or
  prefixed `cd` before `git` is newly denied there too (not probed). A
  step on `bypassPermissions` is not affected. Sandbox and `Edit(path)`
  deny hardening apply to settings Aide does not set. `claude
  ultrareview` needs `--trust-workspace` in a script; `aide-run-spec`
  never calls it.

### Scheduling, connectors, plugins and Haiku (v2.1.330)

- Recurring scheduled tasks and `/loop` run up to 30 days while their
  session runs; a task made before v2.1.330 still ends after 7.
- A `deniedMcpServers` name entry hides only the claude.ai connector it
  names; denying the exact URL blocks every connector there.
- `claude plugin install --json` adds `commandPrinted` (the install
  command wrote to stderr) and `commandFailed` (it failed, was killed or
  timed out). Aide's installer reads only the exit status.
- Haiku 5.5 may refuse (`stop_reason: "refusal"`) before or after partial
  output, with no server-side fallback. `reasoning_extraction` refuses a
  prompt, skill or tool description asking it to write its reasoning in
  the response; a retry is usually refused again, so remove the
  instruction. Aide's skills and rules ask for no such thing.

### Plugins, traces and responses (v2.1.331)

- A plugin manifest may list `optionalDependencies`: plugins installed
  with it that can be disabled or uninstalled on their own.
- `CLAUDE_CODE_DISABLE_RESPONSE_COMPRESSION` asks for uncompressed
  responses behind a proxy that cuts compressed ones off. Not advised yet
  for self-hosted runners or Remote Control.
- `claude_code.llm_request` trace spans carry `gen_ai.usage.*`,
  `gen_ai.response.model` and `gen_ai.operation.name`;
  `gen_ai.usage.input_tokens` includes prompt cache tokens.
- On or after 2026-11-30, a marketplace in managed
  `extraKnownMarketplaces` updates automatically by default;
  `"autoUpdate": false` on its entry turns that off. Aide sets no managed
  marketplaces.

### Interrupt hook, connectors and plugins (v2.1.335)

- An `Interrupt` hook event fires when a turn is interrupted, and says
  whether a person, another session or the system stopped it. Aide
  installs no `Interrupt` hook.
- `claude mcp add --web` adds a remote MCP server as a claude.ai
  connector from the terminal, on paid plans. The connector belongs to
  the claude.ai account, so a step on the board does not load it
  (`ENABLE_CLAUDEAI_MCP_SERVERS=false`).
- Cloud sessions load the plugins and mods in a repository's
  `.claude/skills`. There a plugin hook that reaches out of its own
  folder with `../` fails and can block shell commands. Local sessions
  are not affected, and Aide ships no plugin or mod in a repository.
- Plugins fetched during a headless first start (`-p`, Agent SDK) may not
  load until a later start or an SDK reload. A step on the board runs
  where the plugins are already installed, so only the first `-p` run
  after a plugin is installed can miss it.
- `/claude-api harness-audit` looks for agent harness code written for
  older models, such as loop limits, sub-agents and injected reminders,
  and proposes fixes as a diff. `/claude-api prompt-audit` now flags broad
  ask-first rules, instructions to always delegate and lines that treat
  earlier answers as done.

### Retry watchdog and headless fixes (v2.1.336)

- `CLAUDE_CODE_RETRY_WATCHDOG=1` keeps an unattended session retrying
  `429` and `529` errors past `CLAUDE_CODE_MAX_RETRIES`, and at a usage
  limit it waits for the reset. `CLAUDE_CODE_RETRY_WATCHDOG_MAX_SUBAGENT_MODEL_LIMIT_WAIT_MS`
  (new) lets it end a subagent's wait at some usage limits instead of
  sleeping until the reset; the env-vars page does not list it yet.
- Neither `aide-run-spec` nor the board's host sets
  `CLAUDE_CODE_RETRY_WATCHDOG` (checked 2026-12-04), so neither variable
  touches a step. A step that hits a usage limit stops with
  `provider-limit` (the runner's `provider-limit.sh`),
  and the board starts it again after the reset
  (`dashboard/src/queue/runner/usage-limit.ts`).
- Headless fixes: `claude -p` no longer waits up to 30 seconds at exit
  when a plugin's npm registry cannot be reached; `-p --resume` and
  `--continue` no longer fail when a session's saved name is not text;
  and a resumed conversation no longer loses its last messages after a
  crash or kill in sessions with telemetry off.

### Unchecked actions, background skills and hook metadata (v2.1.337)

- A `claude -p` or SDK run in auto mode now ends with `is_error: true`
  and exit 1 when auto mode could not check an action.
  `CLAUDE_CODE_DISABLE_UNCHECKED_ACTIONS_ERROR=1` turns that off. No
  board run starts in auto mode: every step turn, the merge's repair
  session and the scheduled jobs pass `--permission-mode`
  (`bypassPermissions` or `acceptEdits`, from `queue-config.json`). The
  board's own `claude -p /usage` and `/model` can start in auto mode on a
  host whose settings say `"auto"`, but they call no tool, so there is
  no action to check (checked 2026-12-05).
- A running skill can be sent to the background with "Run in background"
  in Desktop, cloud and Remote Control sessions, but not on third-party
  providers. `background: false` in the skill's frontmatter keeps it in
  the conversation. See "Skill/Agent frontmatter".
- `built_in` in the MCP server details a hook receives; see "Hooks".

### `mv` in acceptEdits, compiled binaries and auto mode (v2.1.339, v2.1.340)

- **`mv` asks in `acceptEdits` (v2.1.340).** Accept edits mode now asks
  before every `mv`, so a `-p` run in that mode has it denied unless an
  allow rule such as `Bash(mv *)` covers it. The notes say nothing of
  `git mv`. `acceptEdits` is the code's default for every board step but
  implement, unless `queue-config.json` names the step. No step prompt or
  skill asks for `mv` (checked 2026-12-09), so the runner adds no allow
  rule. A step on `bypassPermissions` is not affected.
- **Compiled binaries (v2.1.339).** The binaries are compiled ahead of
  time. They ignore `BUN_INSPECT` and most `BUN_OPTIONS`, and on macOS
  and Linux need a stack limit of at least 540 KB. Aide sets neither
  variable nor a stack limit, and launchd's default stack limit on the
  serving host is 8 MB (checked 2026-12-09).
- **Frontmatter over 64 KB (v2.1.340).** A skill, command or agent from a
  project or plugin does not load when the frontmatter at the top of its
  file is over 64 KB; `/status` names the file. The largest frontmatter
  in Aide's skills is under 1 KB.
- **Auto mode.** Its built-in safety check is ending for sessions that
  connect to Anthropic directly or through a gateway, and v2.1.339 warns
  about that and about what changes for hooks that edit tool input. When
  the check cannot run, auto mode now asks instead of refusing. From
  v2.1.340 it blocks browser and simulator actions from MCP servers, such
  as Playwright clicks, that the check flags, even when a rule allows
  them. No board run starts in auto mode (see v2.1.337 above), and Aide
  installs no hook that edits tool input.
- **HTTP hooks behind a company proxy (v2.1.339).** With the Bash sandbox
  on, each HTTP hook's host must be listed in
  `sandbox.network.allowedDomains`. Aide installs no HTTP hook.
- **`lockedEffortLevel` (v2.1.340)** in managed settings locks the effort
  level for an organisation. Aide sets no managed settings.
- **`dontAsk` (best-practices page, 2026-12-09).** The page now says
  `--permission-mode dontAsk` refuses "most other calls" that would have
  prompted, where it said "anything else". It names no exception. No
  board run uses `dontAsk`.
- The self-hosted runner's breaking changes in both releases do not
  touch Aide, which does not use the self-hosted runner.

### Accounts, the sandbox and settings (v2.1.341 to v2.1.353)

Release notes, not probed unless a check is named.

- **`CLAUDE_CONFIG_DIR` (v2.1.347).** With it set, `~/.claude`
  instructions no longer load. Keeping them takes `@~/.claude/CLAUDE.md`
  in the config folder's own `CLAUDE.md` and its `rules` linked to
  `~/.claude/rules`. A value that starts with `~` is not expanded, and
  Claude Code warns about it at startup (v2.1.352). The runner sets the
  variable for a step on a second Claude login;
  `dashboard/docs/running-specs.md`, "Setting up a second Claude login",
  lists the links that folder needs, `CLAUDE.md` and `rules` among them.
- **Another account's session (v2.1.341, v2.1.348).** `claude -p` stops
  before continuing a session that another account or API key made
  (rolling out); `--allow-account-switch` or
  `CLAUDE_CODE_DISABLE_ACCOUNT_DIALOG=1` lets it go on. It also stops
  before a Claude plan's chat continues on a Console API key;
  `--fork-session` or `--allow-account-switch` lets that go on. Neither
  `aide-run-spec` nor the dashboard passes any of them (checked
  2026-12-19), so a step that resumes, on one Claude login, a session
  another login made can be stopped once the rollout reaches the account.
- **`-p` exit status (v2.1.346).** With text or JSON output, `claude -p`
  exits 1 when a skill or custom command cannot build its prompt, such as
  when its shell command fails. Every turn the runner starts uses
  `stream-json`, which the note does not name.
- **`earlier_results` (v2.1.353).** `claude -p --output-format json`
  carries the answers of earlier turns when background work starts
  another turn. Nothing in Aide uses `--output-format json`.
- **A damaged `~/.claude.json` (v2.1.348).** With
  `CLAUDE_CODE_RESTORE_CONFIG_FROM_BACKUP` set, `claude -p` restores the
  file from its newest good backup instead of exiting. Aide sets it
  nowhere.
- **Saved logins in the sandbox (v2.1.341).** Sandboxed commands do not
  read saved SSH, cloud and similar logins by default.
  `sandbox.filesystem.allowRead` allows one, and
  `sandbox.credentials.preset: "none"` allows all. The sandbox settings
  the runner passes set neither
  (`core/scripts/lib/run-spec/setup/sandbox.sh`).
- **`autoAllowBashIfSandboxed` in auto mode (v2.1.345).** Auto mode checks
  sandboxed Bash commands like any other: the setting does not approve
  them there, and an ask rule on all of `Bash` asks for them too. The
  runner sets it to `true`, and no board run starts in auto mode (see
  v2.1.337 above).
- **The sandbox engine (v2.1.345).** Claude Code looks for
  `@anthropic-ai/sandbox-runtime` on PATH; the note says to reinstall it
  with `--prefix ~/.npm-global` if Java tools lose the network. Aide
  installs that package's `srt` through mise for Codex and Antigravity
  turns (`core/scripts/lib/ai-tools/dependencies.sh`); whether Claude
  Code's sandbox uses that copy has not been checked.
- **New repositories (v2.1.346, macOS).** `sandbox.allowNewRepositories`
  lets sandboxed commands clone or create git repositories inside the
  project. The runner does not set it.
- **Local ports (v2.1.352, macOS).** `sandbox.network.allowLocalPorts`
  lets sandboxed commands connect to the localhost ports it lists. The
  runner sets only `network.allowLocalBinding`.
- **Shell startup files (v2.1.349, macOS and Linux).** Sandboxed sessions
  run shell startup files in an empty folder, so aliases and functions a
  project's folder brings do not load, nor variables in Claude Desktop
  (set `env` in settings instead). When the shell reads a startup file
  such as `.zshenv` for every command, a Bash command that sets a
  variable and would run outside the sandbox asks first, and is refused
  in `claude -p`. The runner passes `allowUnsandboxedCommands: false`.
- **`git status`, `diff` and `log` (v2.1.349).** In the notes' words:
  "Changed Claude's `git status`, `diff` and `log` to ask first, except in
  auto mode, where you trust only a folder inside the repository; trust
  its top folder, or use `--add-dir ~` if it's your home". Not probed
  against a `-p` step.
- **MCP parameter rules (v2.1.352).** Deny and ask rules in settings
  files can name one parameter of an MCP tool, such as
  `mcp__github__create_pull_request(repo:acme*)`. Aide writes none.
- **User settings over project settings (v2.1.353).** `disableAllHooks`,
  `disableSkillShellExecution` and `"skipWebFetchPreflight": false` in
  user settings win over a project's `.claude/settings.json`, but not
  over `settings.local.json`. Aide sets none of them.
- **Auto memory (v2.1.348).** `MEMORY.md` is not presented to Claude as
  instructions it must follow exactly; strict rules belong in
  `CLAUDE.md`.

### Models, effort and hooks (v2.1.354)

Release notes, not probed unless a check is named.

- **Opus 5.6 and Sonnet 5.6.** `opus` and `sonnet` name Claude Opus 5.6
  (`claude-opus-5-6`) and Claude Sonnet 5.6 (`claude-sonnet-5-6`) on most
  plans. The board's choices `Opus` and `Sonnet` are those aliases, so
  every Claude step follows them without a change in Aide. A step pinned
  to `claude-opus-5-5` stays there.
- **Effort starts at medium on 5.6.** A level saved for Opus 5.5 or
  Sonnet 5.5 does not carry over. The runner passes `--effort` only when
  the job request names one, and no job the board makes names one; board
  steps ran at medium before this version too (checked 2026-12-22 in the
  steps' transcripts, `output_config.effort`).
- **Sonnet 5.6 and `CLAUDE_CODE_EXTRA_BODY` (breaking).** Sonnet 5.6
  refuses a request whose extra body sets thinking to `disabled` or
  `between_tools`. Aide sets the variable nowhere.
- **Structured output.** A `SubagentStop` hook can no longer block
  structured output or read it in `last_assistant_message` (added in
  v2.1.353, reverted); a `PreToolUse` hook on `StructuredOutput` does
  that. Aide uses neither.
- **`sandbox.filesystem.ask`.** Paths a sandboxed command cannot open
  until a prompt allows them. A `-p` step has no one to answer, and the
  runner does not set it.

### Permission rules and the sandbox (best-practices page, 2026-12-03)

A `Read(...)` deny rule blocks the Read tool, and Claude Code applies it
to some Bash commands such as `cat .env`. It does not apply to a script
that opens the file. Only the sandbox's `denyRead` stops that, which is
why `aide-run-spec` passes the same paths both as deny rules and to the
sandbox (`core/scripts/lib/run-spec/setup/sandbox.sh`).

### Claude Ship and `/ship` (beta, 2026-11-23)

[Source](https://claude.com/resources/articles/introducing-claude-ship).
Claude Ship is three parts working on a GitHub pull request:

- **Code Review** (generally available) reviews at a Quick, Standard or
  Deep level and posts its findings.
- **PR Steward** (beta) fixes failing checks, merge conflicts and review
  findings, and comments after each push. It never approves or merges.
- **Claude Approvals** (beta) approves or asks for a person by a policy
  file in the repository, and can run in observe-only mode.

`/ship` in Claude Code pushes the branch, opens the pull request, and
works on findings and failing checks; it counts as ordinary Claude Code
use. Claude Ship is for Team and Enterprise plans on GitHub, and is
billed on tokens, with spend limits for Code Review and PR Steward. It is
not offered with Zero Data Retention, the HIPAA configuration or
customer-managed keys. Aide does not use it: Merge on the board tests the
merged result and updates the default branch itself.

### MCP capabilities in Claude and Claude Code (2026-11-24)

[Source](https://claude.com/resources/articles/skills-over-mcp-tasks-and-more).
Four capabilities, each at its own stage, reaching an account by its plan
(Pro, Max and Ultra first; Team once an admin turns it on; Enterprise
later):

- **Skills over MCP**: a server ships skills beside its tools, and Claude
  loads one only when it is needed. Generally available in Claude Code
  (v2.1.353).
- **Tasks** (generally available): a server runs a long operation in the
  background, and Claude picks up the result later.
- **Elicitation** (generally available): a server stops to ask the user
  through a form or a link. In `claude -p` every request is still
  cancelled at once (see the support matrix), so a headless run never
  waits.
- **File uploads** (not out yet): files go to a server without passing
  through the context window.

### Code Mode (experimental)

[Source](https://code.claude.com/docs/en/code-mode). Claude writes
JavaScript that makes several tool calls in one step.

- Off by default. `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` turns it on, in
  the shell or the `env` block of `~/.claude/settings.json`; project
  settings files cannot. It may change or be removed in any release.
- It needs an interactive session (v2.1.323 or later, native build): not
  `-p`, background jobs, the VS Code panel, the Desktop app, cloud
  sessions, zero data retention or the HIPAA configuration.
- Deny and ask rules and `PreToolUse` hooks apply to each tool's own name.
  The sandbox covers shell commands only: the JavaScript and its file, web
  and MCP calls run outside it.
- The docs promise no saving in cost or context.
- Aide does not turn it on, and no board step runs in it.

### Skill/Agent frontmatter

Skills and agents support these frontmatter fields:

| Field             | Purpose                                              |
|-------------------|------------------------------------------------------|
| `name`            | Identifier                                           |
| `description`     | Trigger matching (max ~250 chars shown in `/skills`) |
| `effort`          | Reasoning effort for the skill (low/medium/high)     |
| `maxTurns`        | Max number of turns for the agent                    |
| `disallowedTools` | Tools the agent does not have access to              |
| `initialPrompt`   | Auto-submit first turn                               |
| `paths`           | YAML list of globs for path-specific activation      |
| `background`      | `false` keeps a skill out of "Run in background"     |

A skill's `model` setting applies to that skill's own calls only
(v2.1.330): subagents, forks, compaction and `/recap` stay on the
session's model. A `context: fork` skill is the exception and runs wholly
on its model. The skills in `core/skills/` cannot set `model`: the
frontmatter allowlist in `test_core_skills.py` does not permit it.
Nor can they set `background`: it changes behaviour in Claude Code alone
(v2.1.337, Desktop, cloud and Remote Control sessions).

---

## GitHub Copilot

**Docs:** <https://docs.github.com/en/copilot>

### Configuration files

| File                | Path                                                                              | Purpose                         |
|---------------------|-----------------------------------------------------------------------------------|---------------------------------|
| Custom instructions | `.github/copilot-instructions.md`                                                 | Repo-wide instructions          |
| Path-specific       | `.github/instructions/*.instructions.md`                                          | Path-specific rules             |
| Global instructions | `~/.copilot/copilot-instructions.md`                                              | Personal instructions           |
| Skills              | `~/.copilot/skills/`, `~/.agents/skills/`, `.github/skills/`                      | SKILL.md-based skills           |
| Custom agents       | `.github/agents/*.md`                                                             | Agent definitions               |
| CLI config          | `~/.copilot/config.json`                                                          | CLI configuration               |
| Workspace MCP       | `.mcp.json`, `.github/mcp.json`                                                   | MCP servers (JSONC, v1.0.116+)  |
| Project `.copilot/` | `.copilot/skills/`, `.copilot/mcp-config.json`                                    | Trusted workspaces (v1.0.129+)  |
| Coding Agent env    | `.github/workflows/copilot-setup-steps.yml`                                       | CI environment for Coding Agent |

### Path-specific instructions

Files in `.github/instructions/` with the `.instructions.md` suffix.
Require YAML frontmatter with an `applyTo` glob:

```yaml
---
applyTo: "**/*.ts,**/*.tsx"
---
```

### Custom agents

Files in `.github/agents/*.md`. YAML frontmatter with `name`,
`description`, `tools`, `model`, `mcp-servers`.

From v1.0.117 a custom agent can opt in to tools explicitly, and a
subagent keeps to the `tools` list in its agent file even when the file
has no prompt. The release notes give no syntax for the opt-in; check
the custom-agent docs before writing one.

### Sandbox, approvals and `-p` (v1.0.117+)

- **CA certificates:** `sandbox.userPolicy.network.extraCaCertificates`,
  in user or managed settings, makes sandboxed commands trust extra CA
  certificates, for a proxy that intercepts TLS. Aide sets none.
- **Worktrees:** in a linked Git worktree the sandbox may write, commits,
  new branches and stashing work again. The repository's existing
  settings files stay read-only to sandboxed commands and agent edits.
- **MCP approvals:** approving an MCP server's tools, for the session or
  for a location, covers that server's tools alone, also when the
  server's name matches a built-in permission type such as shell
  commands or memory stores.
- **Extensions in `-p`:** an extension starts only when its launch is
  already approved: by `--allow-all-tools`, by `--yolo` or by an approval
  saved earlier. Autopilot asks before each launch, which nobody answers
  in a headless run.
- **No child processes (v1.0.118):** `COPILOT_ALLOW_PROCESS_SPAWN=0`,
  set before Copilot starts, stops its runtime from launching any child
  process, shell commands and Git included. Aide neither sets it nor runs
  Copilot from the board, so only a person's own session can have it.
- **Hooks and folder trust (v1.0.119):** hooks from installed plugins and
  `--plugin-dir` plugins run again in a folder that is not trusted, while
  a repository's own hooks still need folder trust. Aide installs no
  Copilot hooks or plugins.
- **`-p` in v1.0.119:** `copilot -p --agent` can select a custom agent
  that a CLI extension provides, when extensions are enabled, and
  OpenTelemetry traces and metrics from `copilot -p` reach configured
  files and OTLP/HTTP collectors again.
- **`-p` in v1.0.120:** `copilot -p` no longer exits before the final
  reply when a background agent finishes and the main agent resumes;
  `-p --silent` prints only the main agent's reply, not a sub-agent's
  ahead of it; and `copilot -p` honours MCP sampling approvals saved for
  the repository or directory. When the model ends tool work with an
  empty answer, a non-interactive run asks it once for a summary. The
  runner does not run Copilot, so nothing in Aide reads that output.
- **`-p` in v1.0.121:** `copilot -p` reports a background agent's failure
  before it exits, and waits for the replies of background tasks that
  have finished. Ctrl+C or SIGTERM while `copilot -p` is starting exits
  130 or 143, not 1 with "Failed to load package index". Nothing in Aide
  reads Copilot's exit status, since the runner does not run Copilot.
- **Approvals in v1.0.121:** a saved approval for an MCP server's tools
  no longer counts as approval of that server's sampling requests: the
  CLI asks first, and Autopilot declines. Commands that create, change or
  delete Git branches or tags follow the normal shell approval rules
  instead of counting as read-only.
- **Allow-all with a sandbox (v1.0.122):** an organisation can permit
  allow-all mode only with the sandbox enforced, while external tools
  stay authorised on their own. Aide sets no organisation policy.
- **`workspaceIndependent` (v1.0.122):** `workspaceIndependent: true` in
  the MCP configuration makes the tools of an eligible local MCP server
  available sooner across workspaces. Aide installs no Copilot MCP
  configuration.
- **Skill budget (v1.0.123):** Copilot warns when skill information is
  shortened or left out because it is over the prompt budget, and names
  `SKILL_CHAR_BUDGET` as the setting that raises it. Skills listed in
  `disabledSkills` are left out of the warning. Aide's skills in
  `~/.agents/skills/` count towards the budget; whether they reach it has
  not been checked.
- **Programmatic tool calling (v1.0.123)** is turned on in `/settings`.
  It is off by default and takes effect after a restart. Aide does not
  turn it on.
- **Per-OS sandbox rules (v1.0.124):**
  `sandbox.userPolicy.filesystem.platforms` sets filesystem rules
  separately for Windows, Linux and macOS, and `/sandbox` edits them per
  system. Aide sets no Copilot sandbox rules.
- **Credentials in the sandbox (v1.0.126, v1.0.129):** sandboxed shells
  always get their own `GH_CONFIG_DIR`, so `gh` is signed in there only
  with `sandbox.auth.gh: true` (v1.0.126). Sandboxed processes cannot
  reach the host's SSH agent, and on Linux and macOS get a private
  temporary directory when none is configured (v1.0.129).
- **Empty final answer (v1.0.127):** a non-interactive run no longer
  fails when the model returns an empty final response after using
  tools.
- **Agent Plugins 1.1 (v1.0.128):** portable hooks and skills, MCP
  profiles and extensions. Aide installs no Copilot plugin.
- **Malformed `settings.json` (v1.0.129):** a non-interactive run exits
  with an error instead of ignoring settings that are not valid JSON.
  Aide writes no Copilot `settings.json`.
- **Project skills and MCP in `.copilot/` (v1.0.129):** in a trusted
  workspace Copilot loads skills from `.copilot/skills/` and MCP servers
  from `.copilot/mcp-config.json`. Aide writes neither.
- **Assisted Permissions (v1.0.119):** an action that matches an
  enterprise `permissions.ask` rule always needs a person's approval.
- **Exit code:** a non-interactive run exits 0 when a session write fails
  for a moment and the final save succeeds. A model pinned to a provider
  that is unavailable is an error, not a silent switch.

### AGENTS.md support

Copilot reads `AGENTS.md` in the repo root and cwd. The CLI supports it,
which is the only surface aide uses.

### Monorepo support (v1.0.11+)

From v1.0.11 Copilot CLI discovers skills, instructions, MCP servers
and agents at every directory level from cwd up to the git root. This
means projects can have project-specific skills in
`.github/skills/` that supplement the global ones in `~/.agents/skills/`.

### Workspace MCP servers and the `env` setting (v1.0.116+)

Copilot CLI loads a workspace's MCP servers from `.mcp.json` and
`.github/mcp.json`. From v1.0.116 both may be JSONC: comments and
trailing commas no longer stop the servers from loading.

From the same version the `env` setting sets environment variables for
every process Copilot starts: shell commands, local LSP and MCP servers,
hooks and extensions, with or without the sandbox. Aide sets no `env`.
A variable set in the environment that starts `copilot` also reaches
the shell commands it runs; `test_copilot_e2e.py` checks that with a
marker variable and `AIDE_INSTALLATION_PATH`.

### Plugins, team defaults and policy

Copilot plugins are named `PLUGIN-NAME@MARKETPLACE-NAME`; awesome-copilot
is the built-in marketplace. Plugins can be switched on from several
places, and they do not carry the same weight:

- **Enterprise managed settings** — `copilot/managed-settings.json` in the
  enterprise's `.github-private` repository. They can require or block a
  plugin or a marketplace, but cannot turn an optional plugin on by
  default. A user cannot override them.
- **Enterprise team settings** — files in `copilot/teams/` mapped by
  `copilot/team-mappings.json`, with `enabledPlugins` added on top of the
  enterprise's. They count as managed policy, so a user cannot override
  them either.
- **Team defaults** (Copilot Business and Enterprise) — set by a team
  maintainer or organization owner on the team's "Customize Copilot" tab
  on github.com. The plugins are on by default for the team's direct
  members in Copilot CLI, VS Code and the Copilot app; members of child
  teams do not get them. Enterprise and organization policy wins over
  them, and a member can turn one off in their client where policy
  allows it. GitHub does not say how the CLI does that.
- **Repository defaults** — `enabledPlugins` and `extraKnownMarketplaces`
  in `.github/copilot/settings.json`. They cannot make a plugin
  mandatory or switch on one that policy blocks, and a user can turn one
  off locally.

Aide installs no Copilot plugins and sets none of these. A Copilot
session may still carry plugins the team or enterprise switched on.

Connectors (verified MCP servers such as Supabase or Box) are reached in
the CLI through `/mcp`, on the Connectors tab. They are in public preview;
on Business and Enterprise an admin must enable the `Editor preview
features` policy. The enterprise MCP allowlist (`allowedMcpServers`,
`deniedMcpServers`) also covers connectors on clients that support MCP
managed settings.

### What Copilot does NOT read

- `~/.claude/skills/` — Claude Code only (CLI dropped it; verified 1.0.79)
- `~/.claude/rules/` — Claude Code only
- `~/.claude/agents/` — Claude Code only
- `.claude/CLAUDE.md` — Coding Agent only; the CLI does not read it

---

## OpenAI Codex CLI

**Docs:** <https://developers.openai.com/codex/cli>
**Repo:** <https://github.com/openai/codex>

### Configuration files

| File               | Path                                                | Purpose                             |
|--------------------|-----------------------------------------------------|-------------------------------------|
| AGENTS.md          | Repo root and down to cwd                           | Instructions (directory walk)       |
| AGENTS.override.md | Same paths                                          | Override without deleting AGENTS.md |
| config.toml        | `~/.codex/config.toml`, `<repo>/.codex/config.toml` | Configuration                       |
| Skills             | `~/.agents/skills/`, `.agents/skills/`              | SKILL.md-based skills               |
| hooks.json         | `~/.codex/hooks.json`, `<repo>/.codex/hooks.json`   | Hooks (experimental)                |

### AGENTS.md

Plain Markdown. Codex walks from the git root down to cwd and concatenates
all AGENTS.md files. `AGENTS.override.md` takes precedence at each level.
Max 32 KiB total by default (`project_doc_max_bytes`); past it the rest is
dropped without a word. Aide's installer sets 65536 (verified 0.172.0).
Loading a project's instructions times out after five minutes (v0.177,
release notes); the notes do not say what the turn does then.

### config.toml

Key sections: `model`, `approval_policy`, `sandbox_mode`,
`project_doc_fallback_filenames`. Supports profiles via
`[profiles.<name>]`.

From v0.172 ([source](https://github.com/openai/codex/releases/tag/rust-v0.172.0)):

- An optional stdio MCP server whose tool list is cached starts on its
  first tool call, not with the session.
- A connected app's tools can each have their own approval reviewer.
- `code_mode_host_grpc` is deprecated: Code Mode always uses gRPC. Aide
  does not set it.

From v0.173 ([source](https://github.com/openai/codex/releases/tag/rust-v0.173.0)):

- Codex shares MCP connections by default, and supports older local
  servers that need `initialize` as their first request.
- A synchronous `command` or MCP tool hook may set `"onFailure":
  "block"`: a `PreToolUse` check that fails then stops the tool. The two
  `PreToolUse` rules Aide installs (`block-git-add-all`,
  `block-watch-mode`) do not set it, as on Claude Code, so a crash in one
  lets the command through.
- `features.daemon_updates = false`, in a managed `requirements.toml` or
  local MDM policy, blocks scheduled and manual daemon updates. Aide sets
  no managed policy.
- With `config_server.oauth` left out, Codex finds the OAuth endpoints a
  config server publishes. Aide configures no config server.

From v0.175 ([source](https://github.com/openai/codex/releases/tag/rust-v0.175.0)):

- `-c` and `--config` are deprecated and take only legacy configuration
  keys; anything else goes in `config.toml` or a dedicated flag.
  `model_reasoning_effort` is still accepted, and an unknown key is
  refused with `unknown configuration field` (verified on 0.179.0).
  `aide-run-spec` passes `-c model_reasoning_effort=<level>` when a step
  names an effort; the value is not checked, so a wrong one reaches the
  thread as it is. Every level Aide offers is one of Codex's own.
- `codex cloud` and `codex apply` are removed; `codex exec --cloud` runs
  a Cloud task from a script. Aide calls none of them.
- A plugin can declare hooks in its `plugin.json`, through the same
  approval as other hooks. Aide ships no Codex plugin.

**Turning skills off** ([source](https://learn.chatgpt.com/docs/build-skills),
2026-11-03). A skill is disabled without being deleted by a
`[[skills.config]]` entry in `~/.codex/config.toml`. Each entry takes
exactly one selector: `path`, an absolute path that matches one
`SKILL.md`, or `name`, which matches every skill with that name. When
several entries match a skill, the last one wins. All the bundled system
skills are turned off for one project with `[skills.bundled]` in that
project's trusted `.codex/config.toml`. Codex reads the change on restart.

**Skill descriptions** ([source](https://learn.chatgpt.com/docs/build-skills)).
Codex shows the model only each skill's name and location, so implicit
selection rests on the name. `omit_skill_descriptions = false` under
`[features]` shows the descriptions again; `codex features list` lists
the flag as stable and `true` by default (verified 0.179.0). Aide's
installer writes it, first in `[features]` or in a new `[features]` table
at the end, and keeps a value already there
(`core/implementations/codex/lib/skill-descriptions.sh`).

```toml
[[skills.config]]   # in ~/.codex/config.toml
name = "linear"
enabled = false

[skills.bundled]   # in a trusted project's .codex/config.toml
enabled = false
```

### Headless runs (`codex exec`)

`codex exec --json` reads the prompt from stdin and prints JSONL; the
`thread.started` event carries the thread id. Without `-m` it runs the first
model in the account's catalogue: `gpt-6.3-astra` on 0.179.0 (`codex
debug models`, verified 2026-12-19). From v0.178 (release notes and
[#66906](https://github.com/openai/codex/pull/66906)) the stream carries
generic `tool_call` items, with the tool's name but not its arguments or
result, for tool calls that have no item of their own, and hook prompts
and subagent activity. A warning is an `error` item marked `severity:
"warning"`. The runner reads only top-level `error` and `turn.failed`
events (`run-spec/turn/model-turn/read.sh`), and the dashboard's activity
list shows no line for a `tool_call` item
(`dashboard/src/queue/parse-stream/entries.ts`).
`--remote <addr>` (v0.171) runs the turn on an existing app
server instead of a local one; Aide does not use it.
`codex exec resume <id> [prompt]` continues that thread and `codex exec fork <id>` branches it
(v0.148); both take `--json`, `-m`, `--output-schema` and
`--dangerously-bypass-approvals-and-sandbox`, but neither `--sandbox`
nor `--add-dir` (verified on 0.154.0). From v0.172 a resumed thread
keeps the sandbox, working directory and workspace roots it started with
unless overridden, and `-c sandbox_mode="<mode>"` overrides the sandbox
(verified on 0.172.0, 2026-11-24; from v0.175 `-c` takes only legacy
keys, see "config.toml"). `aide-run-spec` does not use it: every
Codex turn, resumed or not, runs inside srt with
`--dangerously-bypass-approvals-and-sandbox` (the runner's
`safety-flags.sh`).
From v0.178 `resume` and `fork` keep the saved model, provider and
reasoning effort unless overridden, and append piped input to a prompt
given as an argument. The runner resumes with `-` as the prompt, so the
whole prompt comes from stdin, and passes `--model` and
`-c model_reasoning_effort` when the step names them
(`run-spec/setup/invocation.sh`).
From v0.174 (release notes, not probed) `codex exec` follows the
`approval_policy` in `config.toml` for a new thread, and `resume` and
`fork` keep the policy and reviewer the thread was saved with. It warns
when a human reviewer is required and declines a request that needs a
person's approval. The bypass flag skips approvals, so neither a
configured nor a saved policy reaches a step on the board.
Hook trust granted once persists through `codex exec`
thread start and resume (v0.141). An untrusted project gets no
project-level `AGENTS.md` (v0.150). Aide's own instructions are global
(`~/.codex/AGENTS.md`), which trust does not gate; a project that ships
its own `AGENTS.md` needs the checkouts and worktrees the runner works
in listed under `[projects]` in `~/.codex/config.toml`.

### Plugins (v0.110.0+, stable)

Browsed with `/plugins`; from a script, `codex plugin marketplace add
<path|git>` then `codex plugin add PLUGIN@MARKETPLACE`, stored under
`~/.codex/plugins/cache/`. What a plugin can hold is under "Plugins as a
way to install Aide" above. Sub-agents use path-based addresses (`/root/agent_a`) with
structured inter-agent messaging.

---

## Comparison

### Instructions and rules

| Feature              |     Claude Code     |              Copilot               |       Codex        |
|----------------------|:-------------------:|:----------------------------------:|:------------------:|
| Project instructions |      CLAUDE.md      |      copilot-instructions.md       |     AGENTS.md      |
| Path-specific rules  |  rules/ with paths  |   instructions/*.instructions.md   |         no         |
| Directory walk       |         yes         |       yes (cwd→git root)           |   yes (root→cwd)   |
| Global instructions  | ~/.claude/CLAUDE.md | ~/.copilot/copilot-instructions.md | ~/.codex/AGENTS.md |
| File import          |         no          |                 no                 |         no         |

### Skills and commands

| Feature           |        Claude Code        |   Copilot   |    Codex    |
|-------------------|:-------------------------:|:-----------:|:-----------:|
| Skills (SKILL.md) |            yes            |     yes     |     yes     |
| Custom commands   | unified with skills (.md) |     no      |     no      |
| Slash commands    |        /skill-name        | /skill-name | /skill-name |
| Auto-activation   |  yes (description match)  |     yes     |     yes     |

### Configuration

| Feature          | Claude Code |        Copilot        |         Codex          |
|------------------|:-----------:|:---------------------:|:----------------------:|
| Config format    |    JSON     |         JSON          |          TOML          |
| Config path      |  .claude/   | .github/, ~/.copilot/ |        .codex/         |
| MCP servers      |     yes     |     yes (agents)      |          yes           |
| Hooks            |     yes     |          no           |   yes (experimental)   |
| Agents/subagents |     yes     | yes (.github/agents/) | yes (v0.117+, plugins) |

---

## Sources

### Claude Code

- Docs: <https://code.claude.com/docs/>
- Memory/CLAUDE.md: <https://code.claude.com/docs/en/memory.md>
- Settings: <https://code.claude.com/docs/en/settings.md>
- Skills: <https://code.claude.com/docs/en/skills.md>
- Agents: <https://code.claude.com/docs/en/sub-agents.md>
- Hooks: <https://code.claude.com/docs/en/hooks.md>
- Plugins: <https://code.claude.com/docs/en/plugins/manifest-reference.md>
- MCP: <https://code.claude.com/docs/en/mcp.md>
- Code Mode: <https://code.claude.com/docs/en/code-mode>
- Permission modes: <https://code.claude.com/docs/en/permission-modes>
- Best practices (where permission rules stop): <https://code.claude.com/docs/en/best-practices>
- Release notes: <https://github.com/anthropics/claude-code/releases>
- Haiku 5.5 refusals: <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5>

### GitHub Copilot

- Custom instructions: <https://docs.github.com/en/copilot/customizing-copilot/adding-custom-instructions-for-github-copilot>
- Support matrix: <https://docs.github.com/en/copilot/reference/custom-instructions-support>
- CLI instructions: <https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-custom-instructions>
- Skills: <https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/create-skills>
- CLI skills: <https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-skills>
- Custom agents: <https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/create-custom-agents>
- CLI config: <https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/configure-copilot-cli>
- Workspace MCP JSONC and `env` for spawned processes (v1.0.116): <https://github.com/github/copilot-cli/releases/tag/v1.0.116>
- Coding Agent env: <https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-environment>
- Plugins and their precedence: <https://docs.github.com/copilot/concepts/customizations/plugins>
- CLI plugins: <https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-creating>
- Team defaults: <https://github.blog/changelog/2026-11-18-customize-github-copilot-for-your-team>
- Enterprise team settings: <https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/override-settings-for-teams>
- Connectors: <https://github.blog/changelog/2026-11-18-connect-supabase-box-calendly-and-more-to-copilot>
- MCP allowlist: <https://docs.github.com/enterprise-cloud@latest/copilot/how-tos/administer-copilot/manage-mcp-usage/configure-enterprise-allowlist>

### OpenAI Codex

- Docs: <https://developers.openai.com/codex/cli>
- AGENTS.md: <https://developers.openai.com/codex/guides/agents-md>
- Config: <https://developers.openai.com/codex/config-advanced>
- Skills: <https://developers.openai.com/codex/skills>
- MCP: <https://developers.openai.com/codex/mcp>
- Hooks: <https://developers.openai.com/codex/hooks>
- Plugins: <https://developers.openai.com/codex/plugins/build>
- Repo: <https://github.com/openai/codex>
