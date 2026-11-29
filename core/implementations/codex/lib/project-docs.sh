#!/usr/bin/env bash
# project-docs.sh - Let Codex read every project's instructions, and read them whole.
# Sourced by core/implementations/codex/install.sh and uninstall.sh.
#
# Codex reads only AGENTS.md as a project's instructions unless
# `project_doc_fallback_filenames` names other files, so a project that has
# only a CLAUDE.md would give Codex no project instructions at all. It also
# reads at most `project_doc_max_bytes` of a project's AGENTS.md files
# together, 32768 by default, and drops the rest without saying so: a
# root AGENTS.md and one in a subfolder easily pass that.

CODEX_PROJECT_DOCS_MARK='# Written by the aide Codex installer, and removed by its uninstaller.'
CODEX_DOC_FALLBACK_LINE='project_doc_fallback_filenames = ["CLAUDE.md"]'
CODEX_DOC_MAX_BYTES_LINE='project_doc_max_bytes = 65536'

# install_codex_project_docs <config>
install_codex_project_docs() {
  _install_codex_top_key "$1" project_doc_max_bytes "$CODEX_DOC_MAX_BYTES_LINE" \
    "reads up to 64 KiB of a project's AGENTS.md files" \
    "set it to 65536 or more for Codex to read a project's AGENTS.md files whole"
  _install_codex_top_key "$1" project_doc_fallback_filenames "$CODEX_DOC_FALLBACK_LINE" \
    "reads CLAUDE.md where a project has no AGENTS.md" \
    "add \"CLAUDE.md\" to it for Codex to read a project's CLAUDE.md where it has no AGENTS.md"
}

# _install_codex_top_key <config> <key> <line> <what it does> <hint when kept>
#
# Adds <line>, under a comment naming its writer, as the file's first lines,
# where a top-level key stays outside every table. A key already there is
# the user's choice and is left alone.
_install_codex_top_key() {
  local config="$1" key="$2" line="$3" what="$4" hint="$5"
  if [ -f "$config" ] && grep -qE "^[[:space:]]*${key}[[:space:]]*=" "$config"; then
    if grep -qxF "$line" "$config"; then
      echo "   ✅ Codex already $what"
    else
      echo "   ⚠️  $key is already set in $config and was left as it is;"
      echo "      $hint"
    fi
    return 0
  fi
  mkdir -p "$(dirname "$config")"
  local rest=""
  [ -f "$config" ] && rest="$(cat "$config")"
  if [ -n "$rest" ]; then
    printf '%s\n%s\n%s\n' "$CODEX_PROJECT_DOCS_MARK" "$line" "$rest" > "$config"
  else
    printf '%s\n%s\n' "$CODEX_PROJECT_DOCS_MARK" "$line" > "$config"
  fi
  echo "   ✅ Codex $what ($config)"
}

# uninstall_codex_project_docs <config>
#
# Removes each key only where it stands under the installer's comment, as
# the installer wrote it; a key without the comment was put there by hand.
uninstall_codex_project_docs() {
  local config="$1" rest
  [ -f "$config" ] || return 0
  grep -qxF "$CODEX_PROJECT_DOCS_MARK" "$config" || return 0
  rest="$(awk -v mark="$CODEX_PROJECT_DOCS_MARK" -v a="$CODEX_DOC_FALLBACK_LINE" -v b="$CODEX_DOC_MAX_BYTES_LINE" '
    { line[NR] = $0 }
    END {
      for (i = 1; i <= NR; i++) {
        if (line[i] == mark && i < NR && (line[i + 1] == a || line[i + 1] == b)) { i++; continue }
        print line[i]
      }
    }' "$config")"
  if [ -n "$rest" ]; then printf '%s\n' "$rest" > "$config"; else rm "$config"; fi
  echo "   ✅ Removed the installer's project_doc_* keys from $config"
}
