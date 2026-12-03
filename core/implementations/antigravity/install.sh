#!/usr/bin/env bash

# install.sh - Installs Antigravity CLI configuration for the aide workspace
# This sets up global rules and shared CLI scripts

set -e  # Exit on error

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
source "$SCRIPT_DIR/../../scripts/_install-steps.sh"
source "$SCRIPT_DIR/_rules.sh"
install_steps_begin antigravity

# 2. Install aide's rules as Antigravity's global rules
echo "2️⃣  Installing global Antigravity rules..."

install_antigravity_rules "$HOME/.gemini/config/rules"

echo ""

# 3. Skills: nothing to do
#
# agy reads ~/.agents/skills for SKILL.md itself, which is where the
# Copilot and Codex installers already put aide's skills.
echo "3️⃣  Skills..."
echo "   ✅ Nothing to install: Antigravity reads ~/.agents/skills itself"

echo ""

install_steps_finish antigravity

echo ""

# 6. Check the sign-in
echo "6️⃣  Checking the sign-in..."
source "$SCRIPT_DIR/_login-check.sh"
report_antigravity_login

echo ""
echo "✅ Antigravity setup complete"
