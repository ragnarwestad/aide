#!/usr/bin/env bash
# run-spec/setup/arguments.sh — the workflow vocabulary this run is checked
# against, the command line it was given, and the refusals that follow
# straight from those two.
#
# Sourced by aide-run-spec at the point this ran when it was part of
# that file, so the order, and every variable it shares with the rest
# of the run, are exactly what they were.

source "$SCRIPT_DIR/lib/spec-result.sh"

# The workflow's own vocabulary: one file, read here and
# imported by the dashboard — see core/scripts/lib/workflow-steps.json's
# own comment for what each list is and why it is shaped the way it is
# (WORKFLOW_STEPS is the names --command accepts; DEPENDENCY_GATED_STEPS
# is narrower: create writes only the spec's own folder and needs nothing
# merged, while analyze plans against code a dependency may still change).
# A missing or unparsable
# file refuses loudly rather than leaving these names unset under `set -u`.
_workflow_steps_file="$SCRIPT_DIR/lib/workflow-steps.json"
[ -f "$_workflow_steps_file" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"the shared workflow-step file is missing: $_workflow_steps_file\"}"
source "$SCRIPT_DIR/lib/workflow/steps.sh"
workflow_steps_load "$_workflow_steps_file" \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"could not read workflow steps from $_workflow_steps_file\"}"
[ -n "$WORKFLOW_STEPS" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"could not read workflowSteps from $_workflow_steps_file\"}"

# The effort levels a step may be run at: the same
# shared-vocabulary pattern as workflow-steps.json above — one file, read
# here and imported by the dashboard.
_effort_levels_file="$SCRIPT_DIR/lib/effort-levels.json"
[ -f "$_effort_levels_file" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"the shared effort-levels file is missing: $_effort_levels_file\"}"
EFFORT_LEVELS="$(jq -r '.effortLevels | join(" ")' "$_effort_levels_file" 2>/dev/null)"
[ -n "$EFFORT_LEVELS" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"could not read effortLevels from $_effort_levels_file\"}"
# The folder names worktreeLinks may not name: one file, read here and
# imported by the dashboard — see its own comment for why they are denied.
_worktree_link_denylist_file="$SCRIPT_DIR/lib/worktree-link-denylist.json"
[ -f "$_worktree_link_denylist_file" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"the shared worktree-link denylist is missing: $_worktree_link_denylist_file\"}"
WORKTREE_LINK_DENYLIST="$(jq -r '.deniedLinkNames | join(" ")' "$_worktree_link_denylist_file" 2>/dev/null)"
[ -n "$WORKTREE_LINK_DENYLIST" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"could not read deniedLinkNames from $_worktree_link_denylist_file\"}"
# The tools a step, Review, Verify and plan-review can run on: one file,
# read here and imported by the dashboard — see its own comment.
_runnable_tools_file="$SCRIPT_DIR/lib/runnable-tools.json"
[ -f "$_runnable_tools_file" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"the shared runnable-tools file is missing: $_runnable_tools_file\"}"
RUNNABLE_TOOLS="$(jq -r '.runnableTools | join(" ")' "$_runnable_tools_file" 2>/dev/null)"
[ -n "$RUNNABLE_TOOLS" ] \
  || early_refusal "{\"ok\":false,\"exitCode\":2,\"terminalReason\":\"refused\",\"error\":\"could not read runnableTools from $_runnable_tools_file\"}"
# The same names as a refusal lists them: "claude, codex, opencode, antigravity or fake-claude".
RUNNABLE_TOOLS_LISTED="$(jq -r '.runnableTools | if length > 1 then (.[:-1] | join(", ")) + " or " + .[-1] else .[0] end' "$_runnable_tools_file")"

# is_runnable_tool <name> — whole-word match against RUNNABLE_TOOLS, so
# neither "" nor "claude codex" passes.
is_runnable_tool() {
  local t
  for t in $RUNNABLE_TOOLS; do [ "$t" = "$1" ] && return 0; done
  return 1
}

# The limits of a short analysis (analyze's Step 3), set here and nowhere
# else: the prompt states them to the skill (setup/invocation.sh) and
# record/short-analysis-check.sh fails a short analysis over any of them.
# Plain assignments, so no environment variable makes them differ per run.
SHORT_ANALYSIS_GRADE="LOW"
SHORT_ANALYSIS_MAX_FILES=3

project_dir=""; project_name=""; command_name=""; spec_arg=""; timeout_sec=""
branch_arg=""
group_members=""
# Where the caller says this project's spec folders live. The dashboard
# passes it, so the run makes a folder in the same place the landing
# looks for it: the two used to work it out separately — the run from
# `.aide/config`, the landing from its own answer — and a create wrote
# its folder at the specs repo's root while the landing looked for it
# under the project's own directory. Empty means "work it out here", the
# way a run started by hand still does.
specs_root_arg=""
permission_mode=""; result_file=""; model=""; effort=""; session_id=""
kill_grace_sec="30"; do_pull="no"; dry_run="no"
# Which AI actually runs the step. Defaults to claude, so
# every caller that predates this flag — the dashboard, a run started by
# hand — is unaffected until it opts in. Everything around the
# invocation stays one path: the queue, the worktrees, the timeout and
# all the git handling never learn there is a second tool.
tool="claude"
review_tool=""; review_model=""; verify_tool=""; verify_model=""
review_claude_config_dir=""; review_codex_home=""; verify_claude_config_dir=""; verify_codex_home=""
# The plan review an analyze hands over, on an AI and model of its own
# (run-spec/turn/plan-review.sh): the same five flags as --review-*.
plan_review_tool=""; plan_review_model=""; plan_review_claude_config_dir=""; plan_review_codex_home=""; plan_review_bin=""
# `--bin`: the program the step's tool runs as, when its provider names one
# (the Providers page, Binary path). Wins over AIDE_<TOOL>_BIN and PATH.
# `--review-bin` / `--verify-bin` are the same for the two side turns.
bin_arg=""; review_bin=""; verify_bin=""
# `--autocompact`: Claude Code compacts the conversation once it holds this
# many tokens. Empty leaves Claude Code's own setting.
autocompact=""
# What a `create` step is FOR. Every other step names a folder
# that is already on disk; this one makes it, so the two things
# the create step needs come in as arguments instead. Required for a create
# whose --spec does not resolve, meaningless everywhere else.
title=""; description=""
# What the new spec BUILDS ON: the `Depends on:` line, which
# has a reader and no writer but a person at a shell. Comma-separated,
# exactly the shape the line has on disk — stated in the create prompt,
# meaningless everywhere else.
depends_on=""
# Why a `close` step is closing the spec: typed
# by the person closing it, stated in the close prompt so the skill can
# hand it straight to `aide-close-spec --reason`, meaningless for every
# other command.
reason=""
# Create records this choice in the description. After analyze, the
# runner reads that saved choice to mark every acceptance row Not verified.
acceptance_not_required="no"
# Whether a `create` step skips the AI session entirely: the
# New-spec form's "let AI formulate acceptance criteria" box, cleared. A
# bare flag, same shape as --acceptance-not-required: nothing to
# validate, and its absence is the byte-for-byte behaviour every caller
# before this flag existed already has.
no_ai_formulate="no"
# How strictly analyze checks the new spec's acceptance criteria, chosen
# on the New-spec form: off, warn or stop. A `create` that completes
# records it in the new spec's Tracking info, where analyze reads it.
# Empty records nothing, which analyze reads as off.
criteria_checks_arg=""
# Whether the new spec asks to choose between the approaches its analysis
# finds, from the New-spec form's "Let me choose the approach" box: yes or
# no. A `create` that completes records it in the new spec's Tracking
# info, where analyze reads it. Empty records nothing, read as no.
choose_approach_arg=""
# `reopen` only: also put the analysis, the plan and the status back to their
# templates. Without it a reopen keeps every file and runs no model.
reset_files="no"
resume_session=""
# `--claude-config-dir`: the folder a Claude Code step's provider keeps its
# login in, as the directory Claude Code keeps that login in. Empty means
# Claude's own default (`~/.claude`). Set as CLAUDE_CONFIG_DIR for every
# Claude turn (turn/model-turn.sh).
claude_config_dir=""
# `--codex-home`: the folder a Codex step's provider keeps its login in (its
# shadow home when it has one). Empty means Codex's own default. Exported as
# CODEX_HOME for the whole run, so every Codex turn and the runner's own read
# of Codex's session file use it.
codex_home_arg=""
# The file whose contents become the prompt VERBATIM, for `--command
# schedule` alone. A schedule entry names no aide skill and
# no spec folder — its whole "job" is the text at this path, read from
# $project_root before the worktree is cut (see the prompt-construction
# branch below). Meaningless for every other command.
prompt_file=""
# `schedule` with Claude alone: start Claude with the browser of the
# logged-in Chrome, for a job whose prompt reads a page behind a login.
chrome="no"
# `schedule` with Claude alone: run without Claude's sandbox
# (setup/sandbox.sh), for a job whose commands start a browser.
sandbox="yes"
# Where to keep the claude transcript. Opt-in: without it the captured
# output goes with the rest of $work_dir, exactly as it always has, so
# no existing caller changes behaviour.
stream_file=""
# Repos beyond the project and its specs root that this job is expected
# to touch. An implement step once wrote to a third repository
# the run knew nothing about: that half was left uncommitted on the
# machine while the result reported success.
# Where the throwaway checkouts live. Outside every repo, keyed by
# project AND spec: two projects can share one specs repo (aide-specs
# holds both `aide/` and `aide-dashboard/`), and a path keyed by spec
# alone would put their runs in the same directory — which the sweep
# below would then delete out from under a live run.
worktree_base=""
scripts_dir=""
# Default `none`: a run started by hand publishes nothing nobody asked
# for. The queue passes the mode from its config, where the default is
# `branch`.
push_mode="none"
# Whether that default was TYPED or merely left standing. The
# project's manifest may raise it to `pr`, and it may only do so where
# nobody said otherwise — so "explicitly passed" and "left at its
# default" have to be told apart, which the variable above cannot do on
# its own. Unlike the worktree links, whose two files never competed
# with a flag, this precedence has a command line on one side of it.
push_mode_explicit="no"

while [ $# -gt 0 ]; do
  case "$1" in
    --project-dir) project_dir="${2:-}"; shift 2 ;;
    --project-name) project_name="${2:-}"; shift 2 ;;
    --specs-root) specs_root_arg="${2:-}"; shift 2 ;;
    --command) command_name="${2:-}"; shift 2 ;;
    --spec) spec_arg="${2:-}"; shift 2 ;;
    --branch) branch_arg="${2:-}"; shift 2 ;;
    --group-members) group_members="${2:-}"; shift 2 ;;
    --title) title="${2:-}"; shift 2 ;;
    --description) description="${2:-}"; shift 2 ;;
    --depends-on) depends_on="${2:-}"; shift 2 ;;
    --reason) reason="${2:-}"; shift 2 ;;
    --acceptance-not-required) acceptance_not_required="yes"; shift ;;
    --no-ai-formulate) no_ai_formulate="yes"; shift ;;
    --criteria-checks) criteria_checks_arg="${2:-}"; shift 2 ;;
    --choose-approach) choose_approach_arg="${2:-}"; shift 2 ;;
    --reset-files) reset_files="yes"; shift ;;
    --prompt-file) prompt_file="${2:-}"; shift 2 ;;
    --chrome) chrome="yes"; shift ;;
    --no-sandbox) sandbox="no"; shift ;;
    --timeout-sec) timeout_sec="${2:-}"; shift 2 ;;
    --permission-mode) permission_mode="${2:-}"; shift 2 ;;
    --result-file) result_file="${2:-}"; shift 2 ;;
    --model) model="${2:-}"; shift 2 ;;
    --effort) effort="${2:-}"; shift 2 ;;
    --tool) tool="${2:-}"; shift 2 ;;
    --claude-config-dir) claude_config_dir="${2:-}"; shift 2 ;;
    --codex-home) codex_home_arg="${2:-}"; shift 2 ;;
    --bin) bin_arg="${2:-}"; shift 2 ;;
    --review-bin) review_bin="${2:-}"; shift 2 ;;
    --verify-bin) verify_bin="${2:-}"; shift 2 ;;
    --autocompact) autocompact="${2:-}"; shift 2 ;;
    --review-tool) review_tool="${2:-}"; shift 2 ;;
    --review-model) review_model="${2:-}"; shift 2 ;;
    --review-claude-config-dir) review_claude_config_dir="${2:-}"; shift 2 ;;
    --review-codex-home) review_codex_home="${2:-}"; shift 2 ;;
    --verify-tool) verify_tool="${2:-}"; shift 2 ;;
    --verify-model) verify_model="${2:-}"; shift 2 ;;
    --verify-claude-config-dir) verify_claude_config_dir="${2:-}"; shift 2 ;;
    --verify-codex-home) verify_codex_home="${2:-}"; shift 2 ;;
    --plan-review-tool) plan_review_tool="${2:-}"; shift 2 ;;
    --plan-review-model) plan_review_model="${2:-}"; shift 2 ;;
    --plan-review-claude-config-dir) plan_review_claude_config_dir="${2:-}"; shift 2 ;;
    --plan-review-codex-home) plan_review_codex_home="${2:-}"; shift 2 ;;
    --plan-review-bin) plan_review_bin="${2:-}"; shift 2 ;;
    --session-id) session_id="${2:-}"; shift 2 ;;
    --resume-session) resume_session="${2:-}"; shift 2 ;;
    --stream-file) stream_file="${2:-}"; shift 2 ;;
    --kill-grace-sec) kill_grace_sec="${2:-}"; shift 2 ;;
    --push) push_mode="${2:-}"; push_mode_explicit="yes"; shift 2 ;;
    --worktree-base) worktree_base="${2:-}"; shift 2 ;;
    --scripts-dir) scripts_dir="${2:-}"; shift 2 ;;
    --pull) do_pull="yes"; shift ;;
    --dry-run) dry_run="yes"; shift ;;
    *) early_refusal "$(aide_spec_refusal_json "unknown argument: $1")" ;;
  esac
done

# --- refusal ----------------------------------------------------------------
# One place, one shape: a refusal is still a JSON line, so a caller never
# has to parse two formats.
# refuse <problem> [<errorReason>] [<JSON object of fields to add>]
# for a refusal with nothing for the reader to do; refuse_fix gives the fix
# apart, as `errorSolution` beside the problem in `error`.
refuse() {
  refuse_fix "$1" "" "${2:-}" "${3:-}"
}

# refuse_fix <problem> <fix> [<errorReason>] [<JSON object of fields to add>]
refuse_fix() {
  local msg="$1" fix="${2:-}" reason="${3:-}" extra="${4:-}"
  local line
  [ -n "$extra" ] || extra="{}"
  line="$(jq -cn --arg e "$msg" --arg s "$fix" --arg r "$reason" --argjson x "$extra" \
    '{ok:false, exitCode:2, terminalReason:"refused", costUsd:0, costMeasured:false, error:$e}
     + (if $s == "" then {} else {errorSolution:$s} end)
     + (if $r == "" then {} else {errorReason:$r} end) + $x')"
  stage_error "$msg${fix:+ — $fix}"
  aide_part_close "stopped: refused"
  printf '%s\n' "$line"
  [ -n "$result_file" ] && printf '%s\n' "$line" > "$result_file" 2>/dev/null
  exit 2
}

# --- nothing to do ----------------------------------------------------------
# refuse()'s sibling, and deliberately a separate function.
# Every one of refuse()'s dozen-plus callers relies on it meaning failure
# and nothing else, and this is not a failure: a spec found under
# `archive/` whose branch is gone from every root is finished work, not a
# name that does not exist. Saying so is success — ok:true, exit 0 — so
# the dashboard treats the step as any other step with nothing left to
# do (Runner.complete's only two non-success branches key on
# terminalReason timeout/provider-limit and on ok:false; neither applies here).
already_landed() {
  local folder="$1" note line
  note="spec $(aide_spec_reference "$project_name" "$folder") is already archived and its branch is gone from origin — nothing to do"
  line="$(jq -cn --arg n "$note" \
    '{ok:true, exitCode:0, terminalReason:"already-landed", costUsd:0, costMeasured:false, note:$n}')"
  printf '%s\n' "$line"
  [ -n "$result_file" ] && printf '%s\n' "$line" > "$result_file" 2>/dev/null
  echo "aide-run-spec: $note" >&2
  aide_part_close "skipped: already landed"
  exit 0
}

# A decimal is above zero when any of its digits is not 0; bc is not on
# every Linux.
is_positive_number() { [[ "$1" =~ ^[0-9]+([.][0-9]+)?$ ]] && [[ "$1" =~ [1-9] ]]; }

[ -n "$project_dir" ] || refuse "missing --project-dir"
[ -n "$project_name" ] || refuse "missing --project-name"
[ -n "$command_name" ] || refuse "missing --command"
[ -n "$spec_arg" ] || refuse "missing --spec"
[ -n "$timeout_sec" ] || refuse "missing --timeout-sec"
# Never defaulted: the most dangerous knob in the stage is typed out by
# whoever starts the run, or the run does not start.
[ -n "$permission_mode" ] || refuse "missing --permission-mode"
[ -n "$result_file" ] || refuse "missing --result-file"

# A run's branch: safe characters, and either a group's branch or a spec
# prefix with something after it. A name under the group prefix must be a
# whole group branch, so an empty group suffix is refused.
valid_branch_arg() {
  [[ "$1" =~ ^[A-Za-z0-9._/-]+$ ]] || return 1
  case "$1" in "$AIDE_GROUP_BRANCH_PREFIX"*) aide_is_group_branch "$1"; return ;; esac
  [[ "$1" == "$AIDE_BRANCH_PREFIX"?* ]]
}
if [ -n "$branch_arg" ] && ! valid_branch_arg "$branch_arg"; then
  refuse "invalid --branch: $branch_arg"
fi

is_positive_number "$timeout_sec" || refuse "invalid --timeout-sec: $timeout_sec"

case " $WORKFLOW_STEPS " in
  *" $command_name "*) ;;
  *) refuse "invalid --command: $command_name (not an aide workflow step)" ;;
esac
workflow_step_resolve "$command_name" || refuse "invalid workflow record: $command_name"
# The word on the row's own button for this step ("Archive"): there is
# no Run button on a spec's row, so a message that tells the reader to
# press again names the button it means. awk, not ${var^}: /bin/bash is 3.2.
# A scheduled job has no Schedule button: Run now starts it.
if [ "$command_name" = "schedule" ]; then
  step_button="Run now"
else
  step_button="$(printf '%s' "$command_name" | awk '{ print toupper(substr($0, 1, 1)) substr($0, 2) }')"
fi

# A login whose directory has gone is refused before any turn starts, with
# the path in the sentence: Claude Code would otherwise start in an empty
# one, logged out, and say less about why.
if [ -n "$claude_config_dir" ] && [ ! -d "$claude_config_dir" ]; then
  refuse "the Claude account's directory $claude_config_dir is not there on the serving host"
fi
if [ -n "$codex_home_arg" ]; then
  [ -d "$codex_home_arg" ] || refuse "the Codex folder $codex_home_arg is not there on the serving host"
  export CODEX_HOME="$codex_home_arg"
fi
for side_dir in "$review_claude_config_dir" "$review_codex_home" "$verify_claude_config_dir" "$verify_codex_home" \
  "$plan_review_claude_config_dir" "$plan_review_codex_home"; do
  [ -z "$side_dir" ] || [ -d "$side_dir" ] || refuse "the Review or Verify account directory $side_dir is not there on the serving host"
done
for given_bin in "$bin_arg" "$review_bin" "$verify_bin" "$plan_review_bin"; do
  [ -z "$given_bin" ] || { [ -f "$given_bin" ] && [ -x "$given_bin" ]; } \
    || refuse "the provider's binary path $given_bin is not a program on the serving host"
done

# Refused rather than dropped: a job that asked for the browser and ran
# without it would only fail later, saying less about why.
if [ "$chrome" = "yes" ]; then
  [ "$command_name" = "schedule" ] || refuse "--chrome is for --command schedule only, not $command_name"
  [ "${tool:-claude}" = "claude" ] || refuse "--chrome needs --tool claude, not $tool"
fi
if [ "$sandbox" = "no" ]; then
  [ "$command_name" = "schedule" ] || refuse "--no-sandbox is for --command schedule only, not $command_name"
  [ "${tool:-claude}" = "claude" ] || refuse "--no-sandbox needs --tool claude, not $tool"
fi

case "$push_mode" in
  none|branch|pr) ;;
  *) refuse "invalid --push: $push_mode (none, branch or pr)" ;;
esac

case "$criteria_checks_arg" in
  ""|off|warn|stop) ;;
  *) refuse "invalid --criteria-checks: $criteria_checks_arg (off, warn or stop)" ;;
esac

case "$choose_approach_arg" in
  ""|yes|no) ;;
  *) refuse "invalid --choose-approach: $choose_approach_arg (yes or no)" ;;
esac

# `fake-claude` is Claude Code's own path with the binary swapped: same
# command line, same event format, a script instead of a model. It is
# named rather than hidden behind AIDE_CLAUDE_BIN alone so a project
# testing the machinery says so on its rows, and so a run can refuse
# when nothing is there to stand in.
is_runnable_tool "$tool" || refuse "invalid --tool: $tool ($RUNNABLE_TOOLS_LISTED)"

if [ -n "$bin_arg" ] && [ "$tool" = "fake-claude" ]; then
  refuse "--bin is for a real tool, not fake-claude: the stand-in comes from AIDE_CLAUDE_BIN"
fi
if [ -n "$autocompact" ]; then
  case "$tool" in claude|fake-claude) ;; *) refuse "--autocompact is for Claude Code, not $tool" ;; esac
  case "$autocompact" in
    ''|*[!0-9]*) refuse "invalid --autocompact: $autocompact (a number of tokens from 100000 to 1000000)" ;;
  esac
  [ "$autocompact" -ge 100000 ] && [ "$autocompact" -le 1000000 ] \
    || refuse "invalid --autocompact: $autocompact (a number of tokens from 100000 to 1000000)"
fi

for side_tool in "$review_tool" "$verify_tool" "$plan_review_tool"; do
  [ -z "$side_tool" ] || is_runnable_tool "$side_tool" \
    || refuse "invalid Review or Verify tool: $side_tool ($RUNNABLE_TOOLS_LISTED)"
done

if [ -n "$effort" ]; then
  case " $EFFORT_LEVELS " in
    *" $effort "*) ;;
    *) refuse "invalid --effort: $effort (one of: $EFFORT_LEVELS)" ;;
  esac
fi

[ -d "$project_dir" ] || refuse "no such --project-dir: $project_dir"
project_root="$(git -C "$project_dir" rev-parse --show-toplevel 2>/dev/null)" \
  || refuse "not a git repository: $project_dir"
