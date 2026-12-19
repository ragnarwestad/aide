#!/usr/bin/env bash
# skill-descriptions.sh - Let Codex show the model each skill's description.
# Sourced by core/implementations/codex/install.sh and uninstall.sh.
#
# Codex leaves skill descriptions out of what the model sees unless
# `features.omit_skill_descriptions` is false; the model then picks a skill by
# its name alone, and seldom picks Aide's skills in ~/.agents/skills/.

CODEX_SKILL_DESCRIPTIONS_MARK='# Written by the aide Codex installer, and removed by its uninstaller.'
CODEX_SKILL_DESCRIPTIONS_LINE='omit_skill_descriptions = false'
CODEX_FEATURES_HEADER_RE='^[[:space:]]*[[]features[]][[:space:]]*(#.*)?$'

# install_codex_skill_descriptions <config>
#
# Puts the key, under a comment naming its writer, first in the [features]
# table, or in a new [features] table at the end of the file. A value already
# there is the user's choice and is left alone, and so is a features table
# written another way (inline or with dotted keys), which a [features] header
# would make invalid.
install_codex_skill_descriptions() {
  local config="$1"
  local hint="set omit_skill_descriptions = false under [features] for Codex to show the model each skill's description"
  if [ -f "$config" ] && grep -qE '^[[:space:]]*(features\.)?omit_skill_descriptions[[:space:]]*=' "$config"; then
    if grep -qE '^[[:space:]]*(features\.)?omit_skill_descriptions[[:space:]]*=[[:space:]]*false' "$config"; then
      echo "   ✅ Codex already shows the model each skill's description"
    else
      echo "   ⚠️  omit_skill_descriptions is already set in $config and was left as it is;"
      echo "      $hint"
    fi
    return 0
  fi
  mkdir -p "$(dirname "$config")"
  if [ -f "$config" ] && grep -qE "$CODEX_FEATURES_HEADER_RE" "$config"; then
    local rest
    rest="$(awk -v re="$CODEX_FEATURES_HEADER_RE" -v mark="$CODEX_SKILL_DESCRIPTIONS_MARK" -v line="$CODEX_SKILL_DESCRIPTIONS_LINE" '
      { print }
      !done && $0 ~ re { print mark; print line; done = 1 }' "$config")"
    printf '%s\n' "$rest" > "$config"
  elif [ -f "$config" ] && grep -qE '^[[:space:]]*features[[:space:]]*(\.|=)' "$config"; then
    echo "   ⚠️  [features] is written another way in $config and was left as it is;"
    echo "      $hint"
    return 0
  elif [ -s "$config" ]; then
    printf '%s\n\n[features]\n%s\n%s\n' "$(cat "$config")" \
      "$CODEX_SKILL_DESCRIPTIONS_MARK" "$CODEX_SKILL_DESCRIPTIONS_LINE" > "$config.aide-tmp"
    mv "$config.aide-tmp" "$config"
  else
    printf '[features]\n%s\n%s\n' "$CODEX_SKILL_DESCRIPTIONS_MARK" "$CODEX_SKILL_DESCRIPTIONS_LINE" > "$config"
  fi
  echo "   ✅ Codex shows the model each skill's description ($config)"
}

# uninstall_codex_skill_descriptions <config>
#
# Removes the key only where it stands under the installer's comment; a key
# without the comment was put there by hand. A [features] table left empty
# goes too, with the blank line before it.
uninstall_codex_skill_descriptions() {
  local config="$1" rest
  [ -f "$config" ] || return 0
  grep -qxF "$CODEX_SKILL_DESCRIPTIONS_MARK" "$config" || return 0
  grep -qxF "$CODEX_SKILL_DESCRIPTIONS_LINE" "$config" || return 0
  rest="$(awk -v mark="$CODEX_SKILL_DESCRIPTIONS_MARK" -v line="$CODEX_SKILL_DESCRIPTIONS_LINE" -v re="$CODEX_FEATURES_HEADER_RE" '
    { all[NR] = $0 }
    END {
      n = 0
      for (i = 1; i <= NR; i++) {
        if (all[i] == mark && i < NR && all[i + 1] == line) { i++; continue }
        kept[++n] = all[i]
      }
      for (i = 1; i <= n; i++) {
        if (kept[i] ~ re && _empty_table(i)) {
          if (n_out > 0 && out[n_out] == "") n_out--
          continue
        }
        out[++n_out] = kept[i]
      }
      for (i = 1; i <= n_out; i++) print out[i]
    }
    # Whether the table whose header is kept[h] holds no key before the next
    # table header or the end of the file.
    function _empty_table(h,   j) {
      for (j = h + 1; j <= n; j++) {
        if (kept[j] ~ /^[[:space:]]*\[/) return 1
        if (kept[j] !~ /^[[:space:]]*(#.*)?$/) return 0
      }
      return 1
    }' "$config")"
  if [ -n "$rest" ]; then printf '%s\n' "$rest" > "$config"; else rm "$config"; fi
  echo "   ✅ Removed the installer's omit_skill_descriptions from $config"
}
