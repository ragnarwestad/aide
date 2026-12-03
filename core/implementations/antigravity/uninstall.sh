#!/usr/bin/env bash

# uninstall.sh - Removes the Antigravity configuration installed by install.sh
# This reverses all changes made by install.sh

set -e  # Exit on error

source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../../scripts/_uninstall-confirm.sh"
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/_rules.sh"

echo "🗑️  Antigravity Uninstall"
echo "========================="
echo ""

RULES_DIR="$HOME/.gemini/config/rules"

echo "⚠️  This will remove:"
echo "   - aide's rules from $RULES_DIR (aide-rules-*.md; your own rule files are kept)"
echo ""
echo "   It leaves the shared scripts in ~/.local/bin and the skills in"
echo "   ~/.agents/skills alone: other tools and the cron job depend on"
echo "   them, and only uninstall-all.sh removes those."
echo "   agy itself and its sign-in stay: remove ~/.local/bin/agy and"
echo "   ~/.gemini/antigravity-cli by hand to take them away too."
aide_confirm_or_abort

uninstall_antigravity_rules "$RULES_DIR"

echo ""
echo "✅ Antigravity uninstall complete"
