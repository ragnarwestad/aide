#!/usr/bin/env bash
# _rules.sh - aide's rules as Antigravity's global rules.
# Sourced by core/implementations/antigravity/install.sh and uninstall.sh.
#
# agy reads every rule file in ~/.gemini/config/rules/ that starts with
# `trigger: always_on` frontmatter, and cuts each file at 24,000 bytes,
# which core/AGENTS.md outgrows. So the file goes there in parts, one per
# top-level heading, each named aide-rules-<n>.md: files of aide's own,
# replaced whole on an install, beside any rule file of the user's.
# Verified with agy 1.5.23.

ANTIGRAVITY_RULE_LIMIT=24000

# install_antigravity_rules <rules dir>
install_antigravity_rules() {
  local dir="$1" source="${AIDE_INSTRUCTIONS_SOURCE:-$WORKSPACE_ROOT/core/AGENTS.md}" part size
  if [ ! -f "$source" ]; then
    echo "   ❌ core/AGENTS.md not found!"
    echo "   Run core/scripts/build-agents-md.sh first, or make sure you have the latest version: git pull"
    return 1
  fi
  mkdir -p "$dir"
  rm -f "$dir"/aide-rules-*.md
  # A heading inside a fenced code block is a comment, not a new part.
  awk -v dir="$dir" '
    /^```/ { fenced = !fenced }
    (!fenced && /^# /) || NR == 1 {
      if (file) close(file)
      file = sprintf("%s/aide-rules-%d.md", dir, ++n)
      print "---\ntrigger: always_on\n---\n" > file
    }
    { print > file }
  ' "$source"
  for part in "$dir"/aide-rules-*.md; do
    size="$(wc -c < "$part" | tr -d ' ')"
    if [ "$size" -gt "$ANTIGRAVITY_RULE_LIMIT" ]; then
      echo "   ⚠️  ${part/#$HOME/\~} is $size bytes; agy reads only its first $ANTIGRAVITY_RULE_LIMIT"
    fi
  done
  echo "   ✅ Installed: ${dir/#$HOME/\~}/aide-rules-*.md (aide's rules; your own rule files are kept)"
}

# uninstall_antigravity_rules <rules dir>
uninstall_antigravity_rules() {
  local dir="$1" removed=""
  for part in "$dir"/aide-rules-*.md; do
    [ -f "$part" ] || continue
    rm "$part"
    removed=yes
  done
  if [ -n "$removed" ]; then
    echo "   ✅ Removed: ${dir/#$HOME/\~}/aide-rules-*.md"
  else
    echo "   ⏭️  Did not exist: ${dir/#$HOME/\~}/aide-rules-*.md"
  fi
}
