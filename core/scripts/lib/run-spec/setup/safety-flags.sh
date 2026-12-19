#!/usr/bin/env bash
# run-spec/setup/safety-flags.sh — turning a step's permission mode into the
# flags of the tool that runs it. Sourced by aide-run-spec before
# setup/invocation.sh, whose invocation_build calls these.

# Claude's safety is ONE string; Codex's is a sandbox mode and an
# approval policy. The queue stores
# Claude's own names for the modes, so the translation lives here — the
# one place that ever has to turn an aide-level mode name into a CLI
# flag. Kept deliberately as a table with no fall-through: a mode with
# no entry REFUSES rather than being guessed at, because guessing wrong
# means a step running in the wrong sandbox and nobody finding out.
#
# `codex exec` accepts `--sandbox read-only|workspace-write|danger-full-access`
# and `--dangerously-bypass-approvals-and-sandbox`, and has NO
# `--ask-for-approval` — that flag belongs to the interactive command.
# From 0.174.0 `codex exec` follows the approval policy in config.toml, a
# resumed or forked thread keeps the policy and reviewer it was saved
# with, and a request that needs a person's approval is declined. Every
# Codex turn here passes `--dangerously-bypass-approvals-and-sandbox`,
# which skips approvals, so no configured or saved policy reaches a step.
#
# It SETS $safety_flags rather than printing them: `mapfile` is bash 4,
# and this script's shebang finds whatever bash the machine has — which
# on a Mac is still 3.2. invocation_build declares it local, so each
# build gets its own.
# opencode's safety is an AGENT plus one auto-approve switch, and the
# same no-fall-through rule applies. The `plan` agent refuses to create
# a file and says so ("I'm currently in Plan mode (read-only)"), while the
# default `build` agent already allows every tool and `--auto` is what
# additionally answers the rules it would otherwise ASK about. There is
# no sandbox flag to set: the agent IS the boundary.
#
# The `plan` agent alone is not read-only, though: it writes
# `.opencode/plans/*.md`, runs any shell command, and can start a subagent
# through `task` that does both. So a read-only mode also hands opencode a
# config in $opencode_config, which run_model_turn exports as
# OPENCODE_CONFIG_CONTENT. That config outranks the project's own
# `opencode.json`, but a project's rule for ONE agent outranks a general
# rule, which is why the deny is written for the plan agent too and `task`
# is denied with it. The cross-session tools (`opencode_session_create`,
# `_prompt`, `_interrupt`, `_move`, `_rename`) start, steer or change another
# session, which these rules do not bind, so they are denied by their tool ids: OpenCode hides a
# tool whose id is denied for every resource. The plan agent is then left
# with glob, grep, read, skill, todowrite, webfetch and websearch.
# `opencode debug agents --standalone` prints each agent's resolved rules:
# OpenCode 2 names `bash` and `task` there `shell` and `subagent`, and
# under this config the plan agent's last matching rule denies edit (its
# own plan files included), shell and subagent. A test asks the installed
# OpenCode the same question when it is 2.4.2 or later.
# The turn runs with `--standalone` (below): OpenCode 2's background service
# never sees OPENCODE_CONFIG_CONTENT, so a plan turn under the deny could
# run a shell command through it.
# Every mode turns automations off: one would run a prompt or a shell
# command later, after the turn and outside its boundaries.
opencode_config=""
opencode_safety_flags() {
  local deny='{"edit":"deny","bash":"deny","task":"deny","opencode_session_create":"deny","opencode_session_prompt":"deny","opencode_session_interrupt":"deny","opencode_session_move":"deny","opencode_session_rename":"deny"}'
  opencode_config='{"automations":false}'
  case "$1" in
    bypassPermissions) safety_flags=(--agent build --auto) ;;
    acceptEdits)       safety_flags=(--agent build) ;;
    plan|default)      safety_flags=(--agent plan)
                       opencode_config="{\"automations\":false,\"permission\":$deny,\"agent\":{\"plan\":{\"permission\":$deny}}}" ;;
    *) opencode_config=""; return 1 ;;
  esac
}

# Codex's own sandbox cannot start inside srt, which every Codex turn runs
# in (setup/srt.sh): it is always off, and srt's settings say what each
# mode may write.
codex_safety_flags() {
  case "$1" in
    bypassPermissions|acceptEdits|plan|default)
      safety_flags=(--dangerously-bypass-approvals-and-sandbox) ;;
    *) return 1 ;;
  esac
}

# Antigravity, like Codex, is bounded by srt alone: its own sandbox
# (sandbox-exec) cannot start inside srt's, and in print mode every action
# it would ask about is refused unless approval is skipped. So every mode
# skips it, and srt's settings say what the mode may write.
# Its print mode takes the prompt only as an argument, or as stream-json on
# stdin, which is what a turn hands it (`model_turn_launch`): one user
# message, after which agy ends at end of input. invocation_build asks for
# stream-json both ways.
antigravity_safety_flags() {
  case "$1" in
    bypassPermissions|acceptEdits|plan|default)
      safety_flags=(--dangerously-skip-permissions) ;;
    *) return 1 ;;
  esac
}
