#!/usr/bin/env bash
# run-spec/record/specs-guard.sh — a step writes only its own spec folder in the specs repo.
#
# Sourced by aide-run-spec at the point this ran when it was part of
# that file, so the order, and every variable it shares with the rest
# of the run, are exactly what they were.
# --- a step writes only its own spec folder in the specs repo ----------------
# An implement once created two specs beside its own and deleted them again
# on its branch; the creations landed, other runs built on them, and the
# deletion landed on top of that work (2026-09-03). Under the specs ROOT,
# nothing but the spec's own folder — and its archive/ twin, which
# archive moves it to — may change, for every step but create, whose own
# folder is the one it makes. Foreign changes are discarded here, before
# the commit loop below can put them on the branch, and the step ends as
# a scope violation naming them. Untracked files are listed one by one:
# collapsed, a specs root not yet committed reads as the one path
# `specs/`, outside every folder.

if [ "$terminal_reason" = "completed" ] && [ "$command_name" != "create" ] && [ -n "$spec_folder" ]; then
  specs_repo_wt="${specs_wt:-$project_wt}"
  specs_root_rel="${specs_root_wt#"$specs_repo_wt"}"
  specs_root_rel="${specs_root_rel#/}"
  own_prefix="${specs_root_rel:+$specs_root_rel/}$spec_folder/"
  archive_prefix="${specs_root_rel:+$specs_root_rel/}archive/$spec_folder/"
  root_prefix="${specs_root_rel:+$specs_root_rel/}"
  # Whether a changed path lies in the step's own spec folder (or, for a
  # group's archive, a member's). A path under the specs root that does not
  # is a scope violation: the step completed, but wrote outside its folder.
  specs_guard_allowed() {
    local path="$1" member member_prefix member_archive_prefix old_ifs
    case "$path" in "$own_prefix"*|"$archive_prefix"*) return 0 ;; esac
    [ "$command_name" = "archive" ] && [ -n "${group_members:-}" ] || return 1
    old_ifs="$IFS"; IFS=','
    for member in $group_members; do
      member_prefix="${specs_root_rel:+$specs_root_rel/}$member/"
      member_archive_prefix="${specs_root_rel:+$specs_root_rel/}archive/$member/"
      case "$path" in "$member_prefix"*|"$member_archive_prefix"*) IFS="$old_ifs"; return 0 ;; esac
    done
    IFS="$old_ifs"
    return 1
  }
  # A path the default branch already holds as HEAD has it came in with a
  # merge of that branch — another spec archived meanwhile —
  # and is not this step's own write.
  specs_guard_tip="$(default_ref "$specs_repo_wt")"
  specs_guard_own_commits() {
    [ -n "${specs_ref_before:-}" ] || return 0
    if git -C "$specs_repo_wt" rev-parse -q --verify "$specs_guard_tip^{commit}" >/dev/null 2>&1; then
      git -C "$specs_repo_wt" diff --name-only "$specs_ref_before" HEAD -- . 2>/dev/null \
        | grep -Fx -f <(git -C "$specs_repo_wt" diff --name-only "$specs_guard_tip" HEAD -- . 2>/dev/null)
    else
      git -C "$specs_repo_wt" diff --name-only "$specs_ref_before" HEAD -- . 2>/dev/null
    fi
  }
  foreign_paths=""
  while IFS= read -r changed_path; do
    [ -z "$changed_path" ] && continue
    specs_guard_allowed "$changed_path" && continue
    case "$changed_path" in "$root_prefix"*) foreign_paths="${foreign_paths}${changed_path}"$'\n' ;; esac
  done <<EOF_PATHS
$( { git -C "$specs_repo_wt" status --porcelain --untracked-files=all -- . ${git_add_excludes[@]+"${git_add_excludes[@]}"} 2>/dev/null \
      | cut -c4- | sed 's/^.* -> //'; \
     specs_guard_own_commits; } | sort -u)
EOF_PATHS
  if [ -n "$foreign_paths" ]; then
    # Back to what the run started from: a path that existed then is
    # restored from that commit, which also undoes a change the session
    # committed; one that did not is removed. Only the foreign paths —
    # the spec's own folder is untouched.
    specs_guard_start="${specs_ref_before:-HEAD}"
    while IFS= read -r foreign_path; do
      [ -z "$foreign_path" ] && continue
      if git -C "$specs_repo_wt" cat-file -e "$specs_guard_start:$foreign_path" 2>/dev/null; then
        git -C "$specs_repo_wt" checkout -q "$specs_guard_start" -- "$foreign_path"
      else
        git -C "$specs_repo_wt" rm -rq --cached --ignore-unmatch -- "$foreign_path" >/dev/null
        rm -rf "${specs_repo_wt:?}/${foreign_path:?}"
      fi
    done <<EOF_FOREIGN
$foreign_paths
EOF_FOREIGN
    foreign_named="$(printf '%s' "$foreign_paths" | head -3 | tr '\n' ' ' | sed 's/ $//')"
    scope_violation="specs"
    scope_specs_json="$(printf '%s' "$foreign_paths" | head -3 | jq -R . | jq -sc .)"
    stop_step scope-violation "the step reported success but wrote outside its own spec folder in the specs repo — $foreign_named — those changes were discarded; a step writes only $spec_reference" \
      "press $step_button again for this step"
    echo "aide-run-spec: $error_msg — $error_solution" >&2
  fi
fi
