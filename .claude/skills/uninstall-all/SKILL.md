---
name: uninstall-all
description: >-
  Uninstall Aide for all AI tools (Claude Code, Copilot, Codex, OpenCode).
  Runs uninstall-all.sh, which calls each core/implementations/<ai>/uninstall.sh.
  Use when: removing Aide from the machine, cleaning up before a fresh install.
  Do NOT use for: installing (use /install-all). Just one AI? Run
  core/implementations/<ai>/uninstall.sh directly.
disable-model-invocation: true
---

# Uninstall Aide (all AI tools)

Run the orchestrator from the repo root:

```bash
./uninstall-all.sh
```

It runs each AI implementation's own `uninstall.sh`, which reverses what the
respective `install.sh` did. Each installer **asks for its own confirmation** before
deleting anything (so you get one yes/no question per AI). The shared scripts,
the PATH block and the skills in `~/.agents/skills/` go only when every AI was
removed; a no, or a removal that failed, keeps them for the AI still installed.

**Just one AI?** Run its script directly, e.g. `core/implementations/codex/uninstall.sh`.

If removed skills still show up, restart Claude Code.
