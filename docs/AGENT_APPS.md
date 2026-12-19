# Apps for working with coding agents beside Aide

## Table of contents

- [The criteria](#the-criteria)
- [Summary](#summary)
- [T3 Code](#t3-code)
- [Paseo](#paseo)
- [Orca](#orca)
- [Herdr](#herdr)
- [Raycast Agents](#raycast-agents)
- [Amp](#amp)
- [Claude Code in the Claude desktop app](#claude-code-in-the-claude-desktop-app)
- [Codex in the ChatGPT desktop app](#codex-in-the-chatgpt-desktop-app)
- [Measured by others](#measured-by-others)

---

The apps a person sits in front of to run coding agents in parallel, compared on what matters when they are used
beside Aide's board: the board runs a spec's steps unattended on the serving host, while the person works in threads
on a laptop or on the serving host over SSH. [How Aide compares](COMPARISON.md) answers a different question: how
Aide itself compares with spec tools and agent runners.

Every description comes from the tool's own documentation, changelog or source code, linked in its entry, as read on
19 December 2026 for the version named. Where the documentation does not state something, the entry says so. A fact
seen only in the source code says so.

## The criteria

**What it is.** The kind of app, who makes it, and the version described.

**Agents.** Which coding agents it runs, Claude Code, Codex and Gemini among them, and how each is reached: through
the vendor's own CLI and its login, through an API key, or through the app's own agent.

**Accounts.** Whether two accounts of one provider can be used, such as two Claude subscriptions.

**Remote machine.** Whether the agents can run on another machine, such as the board's serving host, over SSH or
otherwise, and what has to be set up there.

**Worktrees and git.** Whether a thread gets its own git worktree, whether its base can be the remote default
branch, and what the app does with commits, branches and pull requests. `aide merge` takes only a branch based on
origin's default branch.

**Handing work to another provider.** Whether a thread can give a task to an agent of another provider, such as a
Claude thread starting a Codex agent.

**Notifications.** What tells the person that an agent has finished or needs an answer, and whether pull request or
CI status is reported.

**Read-only mode.** Whether an agent can be limited to reading, and which permission mode new threads start in.

**Scheduled runs.** Whether a run can start at a set time or on a schedule, and whether the app must be open.

**Licence, platforms and price.**

## Summary

| App            | Agents                                      | Two accounts of one provider           | Remote machine                    | Worktree from the remote default branch | Hand to another provider           | Scheduled runs        |
| -------------- | ------------------------------------------- | -------------------------------------- | --------------------------------- | --------------------------------------- | ---------------------------------- | --------------------- |
| T3 Code        | Claude Code, Codex, Antigravity and more    | Yes, one instance per config folder    | SSH; installs its own server      | Yes, opt-in                             | Yes                                | Yes                   |
| Paseo          | Claude Code, Codex, Antigravity, Gemini CLI | Partly documented                      | SSH to a daemon already running   | Yes, opt-in                             | Yes                                | Yes                   |
| Orca           | About 40 CLIs, Gemini CLI among them        | Codex yes; Claude switched per session | SSH; installs its own server      | Yes, automatic                          | Yes; orchestration is experimental | Yes                   |
| Herdr          | Any CLI started in a pane                   | Not a feature                          | SSH; installs itself after asking | CLI only; default `HEAD`                | Yes                                | Not stated            |
| Raycast Agents | Claude Code and Codex                       | One account folder per provider        | No                                | Yes, opt-in                             | Reviewers only                     | Yes, app must be open |
| Amp            | Its own agent, on many providers' models    | Up to 10 Claude subscriptions          | A runner started on the host      | Not stated on a runner                  | Other models, not other CLIs       | Yes                   |
| Claude app     | Claude models only                          | Not stated                             | SSH; installs Claude Code         | From `origin/HEAD`, opt-in              | Not stated                         | Yes, or in the cloud  |
| Codex app      | OpenAI models only                          | Not stated                             | SSH; needs the Codex CLI there    | Not stated                              | Not stated                         | Yes, app must be open |

## T3 Code

**What it is.** [T3 Code](https://t3.codes/docs), from T3 Tools, is a server on the machine that holds the code
and the agents' CLIs, driven from desktop, web and mobile apps. Version 0.1.17, released 19 December 2026
([releases](https://github.com/pingdotgg/t3code/releases)). [How Aide compares](COMPARISON.md#t3-code) describes it
against the board.

**Agents.** Claude Code, Codex, OpenCode, Grok Build, Antigravity, Kiro, Pi and others, and any agent in the ACP
Registry ([README](https://github.com/pingdotgg/t3code/blob/main/README.md)). Gemini CLI is not named; it could
come only through the ACP Registry ([ACP](https://t3.codes/docs/providers-acp)).

- Claude Code runs the user's own install and its login, a subscription or Anthropic Console
  ([Claude](https://t3.codes/docs/providers-claude)).
- Codex runs the Codex CLI with its own login, ChatGPT or an API key ([Codex](https://t3.codes/docs/providers-codex)).
- Antigravity runs a copy T3 Code installs itself, with a sign-in separate from the terminal's
  ([Antigravity](https://t3.codes/docs/providers-antigravity)).

**Accounts.** A second Claude instance points at its own `CLAUDE_CONFIG_DIR`. A thread can move only between
instances sharing one config folder, so a thread cannot move from one subscription to the other
([Claude](https://t3.codes/docs/providers-claude)). Codex and Antigravity take one instance per account.

**Remote machine.** Settings → Environments adds an SSH host. T3 Code installs its runtime in `~/.t3/runtime` on a
Linux or Apple Silicon macOS host and starts or reuses a server there; the agents' CLIs must be on the PATH of a
non-interactive login shell. Opening the T3 Code app on the host itself stops a server started over SSH with the
default home ([remote access](https://t3.codes/docs/remote-access)). Other machines can also be linked, to hand a
task or a whole thread to them.

**Worktrees and git.** A worktree is chosen per thread, or as the project's default in `t3.json`
([t3.json](https://t3.codes/docs/t3-json)). The base branch is chosen per thread, and new worktrees start from
origin unless that setting is turned off (seen in source, `newWorktreesStartFromOrigin`). Worktrees live in
`~/.t3/worktrees` by default, on branches prefixed `t3/`. One button commits, pushes and opens a pull request
([source control](https://t3.codes/docs/source-control)).

**Handing work to another provider.** Yes: a thread starts another provider's agent, in its own worktree or on a
linked machine ([subagents](https://t3.codes/docs/subagents)).

**Notifications.** Push, Live Activities and widgets on the phone when an agent finishes, fails or needs an answer,
through T3 Connect on both phone and host ([mobile notifications](https://t3.codes/docs/mobile-notifications)).
Desktop notifications are seen only in source. A watched pull request is checked every two minutes and wakes the
agent on failed or passed checks, comments, conflicts or a merge.

**Read-only mode.** Four permission modes: Supervised, Auto-accept edits, Auto and Full access, with Full access the
default. None limits the agent to reading ([permission modes](https://t3.codes/docs/permission-modes)). A plan mode
is seen in source.

**Scheduled runs.** Recurring and one-off schedules and webhook triggers, each run in a new thread or continuing one
([project settings](https://t3.codes/docs/project-settings)). `t3 service install` keeps the server running in the
background; on macOS it starts at login and stops at logout ([background service](https://t3.codes/docs/background-service)).

**Licence, platforms and price.** MIT. Desktop for macOS, Windows and Linux, web, iOS and Android, and a CLI. Free;
T3 Connect is free for three hosts ([FAQ](https://t3.codes/docs/faq)).

## Paseo

**What it is.** [Paseo](https://paseo.sh) is a daemon that runs the agents, driven from desktop, mobile, web and CLI
clients, built by Mohamed Boudra. Version 0.22.0, 18 December 2026
([changelog](https://github.com/getpaseo/paseo/blob/main/CHANGELOG.md)).

**Agents.** Claude Code, Codex, Antigravity, GitHub Copilot, OpenCode, Pi and others built in, and Gemini CLI from
the ACP catalogue ([providers](https://paseo.sh/docs/providers)). Each runs the vendor's CLI with its existing login;
Codex and Antigravity can use an API key instead.

**Accounts.** Several provider entries can extend one built-in provider, each with its own environment; the
documented example sets only an API key ([custom providers](https://paseo.sh/docs/providers/custom)). A Claude entry
with its own `CLAUDE_CONFIG_DIR` appears only in the changelog.

**Remote machine.** Settings → Add host → Remote SSH connects to a daemon that is already running on the host at
`127.0.0.1:6767`; Paseo does not install or start it ([remote access](https://paseo.sh/docs/server/remote-access)).
Whether the daemon starts at login on macOS is not stated. A relay, Tailscale, Docker and linked daemons are the
other ways in.

**Worktrees and git.** Each workspace chooses the project folder, a new worktree or an existing one
([workspaces](https://paseo.sh/docs/workspaces)). The base can be `origin/main`; worktrees live in
`~/.paseo/worktrees/` ([worktrees](https://paseo.sh/docs/worktrees)). Push and Create PR buttons appear in the
changelog only.

**Handing work to another provider.** Yes: agents start and talk to other agents across providers, through Paseo's
MCP tools or `paseo run --provider codex` ([orchestration](https://paseo.sh/docs/orchestration)).

**Notifications.** Desktop and phone notifications, chosen per device (changelog). By default a permission request,
an agent error and a terminal waiting for input notify, and a finished agent does not (seen in source). A watched
pull request wakes the agent on checks, reviews and the merge queue ([MCP](https://paseo.sh/docs/reference/mcp)).

**Read-only mode.** A plan mode for OpenCode and Antigravity is documented. For Claude Code the source shows Plan,
Always Ask, Accept File Edits, Auto and Bypass, with Auto the default.

**Scheduled runs.** Schedules start a new agent on a cron expression; heartbeats send a recurring prompt into an
existing session ([schedules](https://paseo.sh/docs/schedules)).

**Licence, platforms and price.** Apache-2.0. Desktop for macOS, Windows and Linux, iOS and Android, web, CLI and
Docker. Free; the optional hosted Hub is $15 per seat a month on Pro ([Hub](https://paseo.sh/hub)).

## Orca

**What it is.** [Orca](https://orca.dev/docs), from Stably AI, is a desktop app that runs CLI coding agents side by
side, each task in its own worktree, with diff review, remote hosts, a phone app and scheduled automations. Version
1.4.314, 18 December 2026 ([releases](https://github.com/stablyai/orca/releases)).

**Agents.** About 40 CLIs preconfigured, among them Claude Code, Codex, Gemini CLI, Antigravity, Copilot CLI,
OpenCode and Amp ([supported agents](https://orca.dev/docs/agents/supported)). Each runs in a terminal with the
CLI's own login.

**Accounts.** Settings → AI Provider Accounts gives each Codex account its own home, and two Codex sessions can run
under different accounts at once ([hot-swap accounts](https://orca.dev/docs/agents/codex-hot-swap)). Each Claude
account keeps its own config folder, and a switch applies to the next session started
([settings](https://orca.dev/docs/settings)). Antigravity has one login per machine.

**Remote machine.** Settings → SSH adds a host, and Orca installs its own server there on the first connection;
agents keep running when the laptop disconnects ([SSH](https://orca.dev/docs/ssh)). A machine can also run a
headless Orca server for the laptop and phone to pair with ([remote servers](https://orca.dev/docs/remote-servers)).

**Worktrees and git.** Every task gets its own worktree and branch, from a base set per repository, usually
`origin/main` ([worktrees](https://orca.dev/docs/model/worktrees)). Commit, push and Create PR are buttons, and
GitHub auto-merge can be turned on ([commit and push](https://orca.dev/docs/review/commit-push)).

**Handing work to another provider.** "Hand off to agent" starts a new session in another CLI with a prompt built
from the old transcript ([Codex](https://orca.dev/docs/agents/codex)). A coordinator can also start workers on other
agents, but that orchestration is marked experimental ([orchestration](https://orca.dev/docs/cli/orchestration)).

**Notifications.** A desktop notification, sound and Dock badge when an agent finishes
([notifications](https://orca.dev/docs/notifications)), and phone push ([mobile](https://orca.dev/docs/mobile)). A
failed check shows on the worktree; an alert for it is not stated.

**Read-only mode.** New launches pass each CLI's flag for skipping permission prompts by default
([supported agents](https://orca.dev/docs/agents/supported)). Settings → Agents offers Manual, Auto or Yolo. A plan
mode exists only in its chat view.

**Scheduled runs.** `orca automations create` takes presets, cron or a time zone, and can run on a remote host
([automations](https://orca.dev/docs/cli/automations)).

**Licence, platforms and price.** MIT. macOS, Windows and Linux, with iOS and Android companion apps. Free; whether
a paid tier exists is not stated.

## Herdr

**What it is.** [Herdr](https://herdr.dev/docs/concepts/) is a terminal multiplexer for coding agents: one binary
with a background server that keeps agent terminals running across a detach or a dropped SSH connection, and marks
each agent as working, blocked, done or idle. Version 0.9.5, 14 October 2026
([changelog](https://github.com/herdrdev/herdr/blob/master/CHANGELOG.md)). Its site now also offers a separate
desktop app and a runtime, herdr-core, not described here.

**Agents.** Whatever is started in a pane, with its own login. Claude Code, Codex, Copilot CLI, OpenCode,
Antigravity and others are recognised; Gemini CLI only for its state ([agents](https://herdr.dev/docs/agents/)).

**Accounts.** Not a feature. Its integration installer honours `CLAUDE_CONFIG_DIR` and `CODEX_HOME` when set
([integrations](https://herdr.dev/docs/integrations/)).

**Remote machine.** `herdr --remote host` keeps the panes on the host and the interface local, and saved machines
show several hosts in one window; Herdr installs itself on a host after asking
([connecting machines](https://herdr.dev/docs/connecting-machines/)).

**Worktrees and git.** Created on demand, from the sidebar or with `herdr worktree create --base REF`, whose default
is `HEAD` ([CLI reference](https://herdr.dev/docs/cli-reference/)). Commits, pushes and pull requests: not stated.

**Handing work to another provider.** Yes: an agent runs `herdr agent start --kind codex` and prompts, waits for and
reads the new agent ([agent automation](https://herdr.dev/docs/agent-automation/)).

**Notifications.** In-app, in the outer terminal (over SSH too) and as system notifications when an agent finishes or
needs input ([configuration](https://herdr.dev/docs/configuration/)). Pull request and CI alerts: not stated.

**Read-only mode.** Not stated; each agent's own permission modes apply.

**Scheduled runs.** Not stated.

**Licence, platforms and price.** Apache-2.0. macOS, Linux and Windows. Price not stated for this version.

## Raycast Agents

**What it is.** [Raycast Agents](https://manual.raycast.com/agents/quickstart) is a Mac app from Raycast that works
on a repository in a worktree and can take the work to a merged pull request. Version 0.12.2, 18 December 2026,
announced the day before ([blog](https://www.raycast.com/blog/introducing-raycast-agents)).

**Agents.** Claude Code and Codex, through the installed CLI and the account it is signed in to; an API key can
replace the subscription, but the CLI is still needed ([models](https://manual.raycast.com/agents/models-and-subscriptions)).
Gemini is "not yet" ([product page](https://www.raycast.com/agents)).

**Accounts.** One account folder per provider, such as `~/.claude-2`, chosen in Settings → Models
([troubleshooting](https://manual.raycast.com/agents/troubleshooting)). Two Claude subscriptions at once: not stated.

**Remote machine.** No: agents run on the Mac. The iPhone app pairs with that Mac; cloud agents are announced
([remote access](https://manual.raycast.com/agents/remote-access)).

**Worktrees and git.** A worktree is turned on before the first message, from the latest default branch or another
branch, in `~/.raycast-agents/worktrees`. Agents commit, open and merge pull requests and fix failing checks.
Commits get a "Raycast Agent" co-author line unless Settings → Git turns it off
([coding](https://manual.raycast.com/agents/coding)).

**Handing work to another provider.** Subagents and child threads report back to their parent
([threads](https://manual.raycast.com/agents/threads)); which model they run is not stated. `/review` can use
reviewers on other models, which only read.

**Notifications.** Mac notifications when a thread finishes or needs an answer, off by default; iPhone push for
approvals and finished or failed threads.

**Read-only mode.** Ask, Auto (the default) and Full Access per thread, rules in plain language, and a sandbox with
folder and domain lists ([permissions](https://manual.raycast.com/agents/permissions)). A mode that only reads: not
stated.

**Scheduled runs.** Once, hourly, daily or on a cron expression; the app must be open, and a run cannot ask for an
approval ([automations](https://manual.raycast.com/agents/automations)).

**Licence, platforms and price.** Licence not stated. macOS 26 on Apple silicon, and iOS 26 in beta. Free for
individuals; teams and cloud features are to be paid.

## Amp

**What it is.** [Amp](https://ampcode.com/docs/markdown) is a coding agent with web, desktop, mobile and CLI clients
sharing the same threads; its agents work locally, in cloud sandboxes it calls orbs, or on the user's own machines.
CLI version 0.0.1797681644, 19 December 2026.

**Agents.** Its own agent, on Claude, GPT, Gemini and other models. It does not run the vendors' CLIs. Models are
reached through Amp credits, subscriptions (Claude, ChatGPT, Copilot, SuperGrok), API keys or cloud platforms
([model routing](https://ampcode.com/docs/markdown/customize/model-routing)). A Claude subscription runs on Amp's
servers, so the local login and `~/.claude/CLAUDE.md` are not used
([model selector](https://ampcode.com/docs/markdown/model-selector)).

**Accounts.** Up to 10 Claude subscriptions; a thread moves to the next one when it reaches a usage limit
([model routing](https://ampcode.com/docs/markdown/customize/model-routing)).

**Remote machine.** `amp --no-tui --runner-id <id>` makes any machine a runner, also when started over SSH on macOS,
and threads are started on it from the other clients ([runners](https://ampcode.com/docs/markdown/cli/runners)).

**Worktrees and git.** On a runner a worktree is opt-in, a sibling folder on a new branch starting from the current
branch's upstream; choosing the base is not stated. In an orb, Ship commits, rebases on `origin/main`, runs the tests
and pushes straight to the base branch unless Push to Branch is set
([shipping](https://ampcode.com/docs/markdown/orbs/shipping)).

**Handing work to another provider.** Threads can start threads on other models, and its helper agents can be set
to any model ([models and subagents](https://ampcode.com/docs/markdown/models-and-subagents)). Starting another
vendor's CLI agent: not stated.

**Notifications.** The apps notify when a thread is ready for the next message; the CLI plays sounds. It can follow
CI for a commit and report failures ([GitHub](https://ampcode.com/docs/markdown/integrations/github)).

**Read-only mode.** None: "Amp does not ask for approval before running tools." Plugins can add checks
([tools](https://ampcode.com/docs/markdown/tools)).

**Scheduled runs.** A one-off or repeating schedule described in plain language, saved on the thread
([automations](https://ampcode.com/docs/markdown/orbs/automations)).

**Licence, platforms and price.** Proprietary. Web, macOS, Windows, Linux, iOS and Android. Free with credits, or
$20 to $200 a month; the user's own subscriptions and keys carry no Amp fee
([pricing](https://ampcode.com/docs/markdown/pricing)).

## Claude Code in the Claude desktop app

**What it is.** The Code tab of Anthropic's [Claude desktop app](https://code.claude.com/docs/en/desktop), running
several Claude Code sessions in parallel. Version 19.39161.4, 18 December 2026, with Claude Code 2.1.353
([changelog](https://claude.com/docs/cowork/changelog)).

**Agents.** Claude models only, through a Claude subscription, Claude Console or an API key; an organisation can use
Bedrock, Google Cloud or Microsoft Foundry instead.

**Accounts.** A personal and a Team or Enterprise account on the same email can be switched; other accounts need a
log out ([log in](https://support.claude.com/en/articles/13189465-log-in-to-your-claude-account)). Two accounts side
by side: not stated.

**Remote machine.** Add SSH connection in the environment selector; the app installs Claude Code in
`~/.claude/remote/` on a Linux, macOS or Windows host with SFTP, and a task keeps running while the app is
disconnected ([SSH](https://code.claude.com/docs/en/desktop-ssh)). Cloud sessions run on Anthropic's machines.

**Worktrees and git.** Off by default; turned on per session or for an environment, in
`<project-root>/.claude/worktrees/`. New worktrees branch from `origin/HEAD`
([worktrees](https://code.claude.com/docs/en/worktrees#choose-the-base-branch)). Create PR pushes and opens a pull
request; auto-fix and auto-merge are offered outside SSH sessions
([desktop](https://code.claude.com/docs/en/desktop#monitor-pull-request-status)).

**Handing work to another provider.** Not stated. Subagents run inside a session, and Claude can message the user's
other sessions.

**Notifications.** An OS notification when a session finishes out of view; phone push through Remote Control when a
task finishes or needs a decision. CI status shows in the Changes card.

**Read-only mode.** Manual, Accept edits, Plan, Auto and Bypass permissions; Plan reads and proposes without editing
([permission modes](https://code.claude.com/docs/en/desktop#choose-a-permission-mode)). Bash sandboxing can be
turned on.

**Scheduled runs.** Local tasks run while the app is open and the computer awake; cloud tasks run with it off
([scheduled tasks](https://code.claude.com/docs/en/desktop-scheduled-tasks)).

**Licence, platforms and price.** Proprietary. macOS, Windows, and Linux in beta. Needs Pro, Max, Ultra, Team,
Enterprise or Console; Pro is $20 a month ([pricing](https://claude.com/pricing)).

## Codex in the ChatGPT desktop app

**What it is.** OpenAI's Codex app has been part of the
[ChatGPT desktop app](https://learn.chatgpt.com/docs/app) since July 2026. Codex app 26.1209, 10 December 2026
([changelog](https://learn.chatgpt.com/docs/changelog)).

**Agents.** OpenAI models, through a ChatGPT subscription or an API key ([auth](https://learn.chatgpt.com/docs/auth)).
The pricing page leaves the desktop app out of what an API key covers.

**Accounts.** Not stated for the desktop app; switching accounts is documented for ChatGPT on the web and phones.

**Remote machine.** The host goes in `~/.ssh/config`, with the Codex CLI installed and signed in there, then
Settings → Connections → SSH ([remote connections](https://learn.chatgpt.com/docs/remote-connections)). Handoff
moves a chat and its git state between hosts.

**Worktrees and git.** Chosen under the composer, one per chat, from a starting branch picked by the user, in
`$CODEX_HOME/worktrees`; `origin/main` as the base is not stated
([worktrees](https://learn.chatgpt.com/docs/environments/git-worktrees)). Create branch here, then commit, push and
open a pull request.

**Handing work to another provider.** Not stated. Subagents are on by default, and custom agents can use other
OpenAI models ([subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents)).

**Notifications.** Desktop notifications for finished turns, permissions and questions, and phone notifications
([notifications](https://learn.chatgpt.com/docs/notifications)). A pull request's checks show in code review.

**Read-only mode.** Ask for approval, Approve for me (the default), Full access and Custom; a `read-only` sandbox
mode in `config.toml`; `/plan` ([permission modes](https://learn.chatgpt.com/docs/permission-modes)).

**Scheduled runs.** Standalone tasks or tasks inside a chat, on intervals or an RRULE; local projects need the
computer on and the app running ([automations](https://learn.chatgpt.com/docs/automations)).

**Licence, platforms and price.** Licence not stated. macOS, Windows, and Linux in preview. Included from ChatGPT
Plus at $20 a month; Free and Go get it as it rolls out ([pricing](https://learn.chatgpt.com/docs/pricing)).

## Measured by others

[Vox's comparison](https://x.com/Voxyz_ai/status/2134247536458186790), tested on 18 December 2026 with different
models per app, measured the median of three first replies: Raycast Agents 1.6 s, T3 Code 2.8 s, Paseo 4.7 s, Orca
4.8 s, Herdr 7.0 s and Amp 25 s. In the same test Raycast Agents' workers did not always wake the thread that started
them, and Herdr's never did.
