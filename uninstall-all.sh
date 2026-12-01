#!/usr/bin/env bash
# Uninstalls aide for ALL AI tools.
#
# Runs each core/implementations/<ai>/uninstall.sh. Each one asks for its own
# confirmation before deleting anything. The shared scripts in ~/.local/bin,
# the PATH block and the shared skills are removed at the end by this script
# only, and only when every tool was removed: a tool that was kept, or whose
# removal failed, still depends on them.
#
# If you only want to uninstall one AI, run its script directly, e.g.:
#   core/implementations/codex/uninstall.sh

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🗑️  aide — uninstalling all AI tools"
echo "==============================================="

status=0
kept=""
failed=""
source "$ROOT/core/scripts/_uninstall-confirm.sh"
source "$ROOT/core/scripts/lib/ai-tools/read.sh"
tool_ids="$(ai_tool_ids)" || exit 1
for id in $tool_ids; do
  ai="$(ai_tool_field "$id" implementation)" || exit 1
  echo ""
  echo "═══════ $ai ═══════"
  rc=0
  "$ROOT/core/implementations/$ai/uninstall.sh" || rc=$?
  if [ "$rc" -eq 0 ]; then
    echo "✅ $ai done"
  elif [ "$rc" -eq "$AIDE_UNINSTALL_DECLINED" ]; then
    echo "↩️  $ai kept"
    kept="$kept $ai"
  else
    echo "⚠️  $ai failed (continuing)"
    failed="$failed $ai"
    status=1
  fi
done

echo ""
if [ -n "$kept$failed" ]; then
  echo "═══════ shared scripts and skills ═══════"
  echo "Kept: the shared scripts in ~/.local/bin/, the PATH block and the"
  echo "skills in ~/.agents/skills/, since a tool that is still installed uses them."
  [ -z "$kept" ] || echo "Kept tools:$kept"
  [ -z "$failed" ] || echo "Failed:$failed — see the log above."
  exit "$status"
fi

echo "═══════ shared scripts ═══════"
echo "Removing shared scripts from ~/.local/bin/..."
source "$ROOT/core/scripts/_install-bin.sh"
uninstall_common_bin
uninstall_shell_path

echo ""
echo "═══════ shared skills ═══════"
echo "Removing skills from ~/.agents/skills/..."
source "$ROOT/core/scripts/_install-skills.sh"
uninstall_skills "$HOME/.agents/skills"

echo ""
echo "✅ All uninstalled."
