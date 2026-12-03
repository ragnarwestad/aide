# Antigravity implementation

## Table of contents

- [Install](#install)
- [What it installs](#what-it-installs)
- [Check it worked](#check-it-worked)
- [What to know about Antigravity](#what-to-know-about-antigravity)

---

For a person installing Aide for [Antigravity CLI](https://antigravity.google) (`agy`), Google's agent for the
Gemini models, or checking that install. The prerequisites, what every installer does, updating and uninstalling are
in [docs/INSTALLATION.md](../../../docs/INSTALLATION.md); which files agy reads, and how the board runs it, are in
[docs/AI_SUPPORT_MATRIX.md](../../../docs/AI_SUPPORT_MATRIX.md#antigravity).

## Install

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash   # agy in ~/.local/bin; upgrade-ai-tools runs agy update

cd ~/develop/aide
core/implementations/antigravity/install.sh
```

Then sign in with a Google account, **in this form**, on the machine that serves the board:

```bash
SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true agy acp --login
```

A plain `agy` signs in to the macOS login keychain, which no step may read. With `SSH_CONNECTION` set, agy keeps the
sign-in in `~/.gemini/antigravity-cli/antigravity-oauth-token` instead, the one file of it a step is given. The
installer says whether that sign-in is there.

---

## What it installs

On top of [what every installer puts in place](../../../docs/INSTALLATION.md#what-every-installer-puts-in-place):

| What                            | Where                                                                    |
| ------------------------------- | ------------------------------------------------------------------------ |
| Aide's rules (`core/AGENTS.md`) | `~/.gemini/config/rules/aide-rules-*.md`, one file per top-level heading |

agy cuts every rule file at 24,000 bytes, which `core/AGENTS.md` outgrows, so the rules arrive in parts, each starting
with `trigger: always_on`. A rule file of your own in that folder is kept.

No skills: agy reads `~/.agents/skills` for `SKILL.md` itself, which is where the Codex and Copilot installers put
Aide's skills. Install for one of them too.

---

## Check it worked

```bash
aide-preflight antigravity
SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' agy models
```

`agy models` lists the models when the sign-in a step reads is there, and asks for a sign-in when it is not.

---

## What to know about Antigravity

- **One sign-in per machine.** agy keeps one Google sign-in, so the board has one Antigravity provider.
- **The models are Gemini's, by effort:** `gemini-4-hydrogen-low`, `-medium`, `-high` and `-xhigh` (1.5.23).
  `agy models` lists them; the board's Models page reads the same list.
- **No dollar cost.** agy reports tokens, not a price, so a step on it shows tokens only.
- **The quota is Google's**: `agy usage` shows the weekly and five-hour windows, and the provider's page on the board
  reads them.
