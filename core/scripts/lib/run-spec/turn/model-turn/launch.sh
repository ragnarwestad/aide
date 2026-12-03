#!/usr/bin/env bash
# run-spec/turn/model-turn/launch.sh — what a model turn's process starts
# with: its environment and its command line. Called inside the subshell
# run_model_turn (model-turn/index.sh) starts the turn in, so what it
# exports reaches that turn alone, never the step's own test run.

# Exports the turn's environment and sets $launch_argv to the command it
# execs. Fails when srt's settings cannot be written.
turn_launch() {
  # opencode's read-only config ($opencode_config, setup/safety-flags.sh).
  [ -n "${opencode_config:-}" ] && export OPENCODE_CONFIG_CONTENT="$opencode_config"
  # The step's Claude account, for every Claude turn: the step's own, its
  # review and verification, and the fix turns. A side turn on another
  # tool beside it is not given it.
  case "$tool" in codex|opencode|antigravity) ;; *) [ -n "${claude_config_dir:-}" ] && export CLAUDE_CONFIG_DIR="$claude_config_dir" ;; esac
  # agy updates itself on start unless told not to: the installer updates it.
  # It keeps its Google sign-in in the login keychain, which no step may
  # read, unless it believes it runs over SSH: then it keeps it in
  # ~/.gemini/antigravity-cli/antigravity-oauth-token, the one file of it a
  # turn is given (setup/srt.sh). The board signs in the same way.
  # Verified with agy 1.5.23, 2026-12-03.
  if [ "$tool" = "antigravity" ]; then
    export AGY_CLI_DISABLE_AUTO_UPDATE=true SSH_CONNECTION="${SSH_CONNECTION:-127.0.0.1 0 127.0.0.1 0}"
  fi
  # The tests the session runs itself keep to the same share as the runner's own run.
  local workers settings="$work_dir/srt-settings.json"
  workers="$(test_workers_now)"; [ -n "$workers" ] && export AIDE_TEST_WORKERS="$workers"
  launch_argv=("${argv[@]}")
  # A Codex, OpenCode or Antigravity turn starts inside srt, with its settings
  # written afresh for each turn, so none starts with what an earlier one
  # wrote (setup/srt.sh).
  case "$tool" in codex|opencode|antigravity)
    srt_settings_json "$tool" "${turn_permission:-$permission_mode}" "$settings" \
      "$project_wt" ${invocation_add_dirs[@]+"${invocation_add_dirs[@]}"} > "$settings" || return 1
    launch_argv=("$srt_bin" --settings "$settings" -- "${argv[@]}") ;;
  esac
}
