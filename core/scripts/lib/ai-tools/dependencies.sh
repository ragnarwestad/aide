#!/usr/bin/env bash
# The CLI tools besides the AI CLIs that aide keeps on a machine through
# mise. The installer declares them and upgrade-ai-tools upgrades and
# reports them, both from these lists. The AI CLIs themselves are listed
# in tools.txt beside this file.

# Every external CLI aide's own scripts shell out to, declared once so
# every machine that runs aide's installer has it, in the same npm:<pkg>
# style as the AI CLIs in ~/.config/mise/config.toml. A tool with no
# mise-manageable backend (mise itself: it cannot declare itself) is
# checked instead of declared; its absence still reaches the
# installed-files warning banner via install_mise_declared_tools's own
# "no mise" warning. TestRequiredToolsAreDeclared fails when a script or
# installer checks for a tool that is not in this list.
MISE_DECLARED_TOOLS="npm:markdownlint-cli2 jq gh bun pandoc npm:md-to-pdf yt-dlp"

# Upgraded and reported where they are installed, never installed by aide.
MISE_UPGRADE_ONLY_TOOLS="ollama"

# Declared at one version and never upgraded by upgrade-ai-tools, each as
# <package>@<version>=<command>. srt, the sandbox a Codex or OpenCode step
# runs in, refuses a settings file its schema does not accept, so the
# runner's settings and srt move together (SRT_PACKAGE in
# lib/run-spec/setup/srt.sh names the same version).
MISE_PINNED_TOOLS="npm:@anthropic-ai/sandbox-runtime@0.0.83=srt"
