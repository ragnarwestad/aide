"""The tools aide declares it needs: named once in the manifest the
installer reads, kept in step with the upgrade job, and never left as a
bare command the shell might or might not find.

Split out of test_core_scripts.py 2026-09-04 (1064 lines); the tests are
unchanged and keep their names.
"""

import os
import re
import subprocess
import pytest

from .test_core_scripts import _scripts


def _declared_tools(workspace_root):
    text = (workspace_root / "core" / "scripts" / "lib" / "ai-tools" / "dependencies.sh").read_text()
    match = re.search(r'^MISE_DECLARED_TOOLS="([^"]*)"', text, re.MULTILINE)
    assert match and match.group(1).split(), "MISE_DECLARED_TOOLS is missing from dependencies.sh"
    return match.group(1)


def _fake_mise(tmp_path, body):
    """A stand-in `mise`, in its own directory so it can be prepended
    ahead of the ambient PATH — this machine (and likely others aide is
    installed on) has a REAL mise on PATH, which must never be the one
    that runs (plan review, Feasibility should-fix 3: an unprepended fake
    would let the real `mise use -g npm:markdownlint-cli2@latest` attempt
    a genuine network install as a side effect of running the tests)."""
    bin_dir = tmp_path / "fake-bin"
    bin_dir.mkdir(exist_ok=True)
    path = bin_dir / "mise"
    path.write_text(f"#!/usr/bin/env bash\n{body}\n")
    path.chmod(0o755)
    return bin_dir


@pytest.mark.validation
class TestInstallMiseDeclaredTools:
    """install_mise_declared_tools must declare markdownlint-cli2 to mise
    without ever failing the installer when mise or node is missing."""

    def test_warns_and_succeeds_without_mise(self, workspace_root, tmp_path):
        installer = workspace_root / "core" / "scripts" / "_install-bin.sh"
        result = subprocess.run(
            ["bash", "-c", f'source "{installer}"; install_mise_declared_tools'],
            capture_output=True,
            text=True,
            env={"PATH": "/usr/bin:/bin", "HOME": str(tmp_path)},
        )
        assert result.returncode == 0, result.stderr
        assert "mise" in (result.stdout + result.stderr).lower()

    def test_warns_and_succeeds_without_node(self, workspace_root, tmp_path):
        # Fails only on `mise which ...` (how a missing node is detected),
        # succeeds on anything else.
        fake_bin = _fake_mise(
            tmp_path,
            '[ "$1" = "which" ] && exit 1\nexit 0',
        )
        result = _run_declared(workspace_root, tmp_path, fake_bin, os.environ["PATH"])
        assert result.returncode == 0, result.stderr
        assert "node" in (result.stdout + result.stderr).lower()

def _run_declared(workspace_root, tmp_path, fake_bin, rest_of_path="/usr/bin:/bin"):
    """Runs install_mise_declared_tools with `fake_bin` ahead of
    `rest_of_path` on PATH and `tmp_path` as HOME."""
    installer = workspace_root / "core" / "scripts" / "_install-bin.sh"
    return subprocess.run(
        ["bash", "-c", f'source "{installer}"; install_mise_declared_tools'],
        capture_output=True,
        text=True,
        env={"PATH": f"{fake_bin}:{rest_of_path}", "HOME": str(tmp_path)},
    )


@pytest.mark.validation
class TestAFailedDeclaration:
    """A tool mise could not declare is a problem only when it is missing
    from the machine: the dashboard's banner shows every `[aide tools]`
    line, so one for a tool already installed some other way (pandoc from
    brew) is a warning about nothing."""

    @staticmethod
    def _mise_that_cannot_declare(tmp_path):
        # node is there (`mise which` answers), every `mise use` fails.
        return _fake_mise(tmp_path, '[ "$1" = "which" ] && exit 0\nexit 1')

    def test_a_tool_already_on_path_is_reported_found_not_warned(self, workspace_root, tmp_path):
        fake_bin = self._mise_that_cannot_declare(tmp_path)
        pandoc = fake_bin / "pandoc"
        pandoc.write_text("#!/usr/bin/env bash\nexit 0\n")
        pandoc.chmod(0o755)
        out = _run_declared(workspace_root, tmp_path, fake_bin).stdout
        assert "Already on PATH: pandoc" in out, out
        assert not [l for l in out.splitlines() if "[aide tools]" in l and "pandoc" in l], out

    def test_a_missing_tool_is_warned_by_name_not_as_markdown_linting(self, workspace_root, tmp_path):
        fake_bin = self._mise_that_cannot_declare(tmp_path)
        out = _run_declared(workspace_root, tmp_path, fake_bin).stdout
        warned = [l for l in out.splitlines() if "[aide tools]" in l and "pandoc" in l]
        assert warned, out
        assert "markdown linting" not in warned[0], warned[0]
        assert "pandoc is not on PATH" in warned[0], warned[0]


def _implementations(workspace_root):
    """Every implementation that has an installer. Derived rather than
    listed: the rules below hold for EVERY tool aide installs, and a
    hand-written list stops covering the next one the day it is added."""
    root = workspace_root / "core" / "implementations"
    return sorted(d.name for d in root.iterdir() if (d / "install.sh").is_file())


@pytest.mark.validation
class TestMiseDeclaredToolsCoversTheSixNamedTools:
    """Measured: jq, gh, bun, pandoc and md-to-pdf join
    markdownlint-cli2 as tools aide's installer declares on
    every machine, not tools that happen to already be there by hand."""

    SIX_TOOLS = ("markdownlint-cli2", "jq", "gh", "bun", "pandoc", "md-to-pdf")

    def test_declares_all_six_via_fake_mise(self, workspace_root, tmp_path):
        calls = tmp_path / "mise-calls.txt"
        # Prepended ahead of the ambient PATH — this machine has a real
        # mise, and the point is to never let it attempt a real network
        # install as a side effect of running the tests.
        fake_bin = _fake_mise(tmp_path, f'printf "%s\\n" "$*" >> {calls}\nexit 0')
        result = _run_declared(workspace_root, tmp_path, fake_bin, os.environ["PATH"])
        assert result.returncode == 0, result.stderr
        logged = calls.read_text() if calls.exists() else ""

        for pkg in _declared_tools(workspace_root).split():
            assert f"use -g {pkg}@latest" in logged, \
                f"mise was never asked to declare {pkg}: {logged}"


# The literal `command -v <bareword>` form every check in the repo uses
# today (the scope of the check) — a `"$var"` or `$var`
# form after `command -v` does not match, by construction: neither `"`
# nor `$` is in the character class.
_BAREWORD_COMMAND_V = re.compile(r"command -v ([A-Za-z][A-Za-z0-9_.-]*)\b")


# Tools with no mise-manageable backend, and the AI CLIs themselves. An
# AI CLI is the one thing its own implementation is FOR, and
# MISE_DECLARED_TOOLS is what EVERY installer puts on the machine —
# declaring one there would have the Claude Code installer fetch the
# others.
_DECLARED_TOOL_EXCLUDE = {"mise", "claude", "codex", "copilot", "opencode", "agy", "curl"}


@pytest.mark.validation
class TestRequiredToolsAreDeclared:
    """A script or installer that starts checking for a new external tool
    must add it to MISE_DECLARED_TOOLS too, or the machine that lacks it
    stays silently broken."""

    def test_every_command_v_check_is_declared_or_excluded(self, workspace_root):
        declared_tools = _declared_tools(workspace_root)

        files = _scripts(workspace_root)
        for tool in _implementations(workspace_root):
            files.append(workspace_root / "core" / "implementations" / tool / "install.sh")

        undeclared = []
        for f in files:
            for name in _BAREWORD_COMMAND_V.findall(f.read_text()):
                if name in _DECLARED_TOOL_EXCLUDE:
                    continue
                if name not in declared_tools:
                    undeclared.append((f.name, name))
        assert not undeclared, (
            f"tool(s) checked with `command -v` but missing from "
            f"MISE_DECLARED_TOOLS (or the documented exclude set): {undeclared}"
        )


@pytest.mark.validation
class TestUpgradeAiToolsUpgradesAndReportsTheDeclaredTools:
    """A tool declared by the installer that upgrade-ai-tools never
    upgrades goes stale forever after its first install, and one the
    version report leaves out is upgraded silently: a package that
    stopped resolving looks exactly like one that is already current."""

    def _upgrade(self, workspace_root, tmp_path):
        calls = tmp_path / "mise-upgrade.txt"
        # `mise upgrade` records its packages; `mise ls` lists each of them
        # at its own version, plus one tool nothing asked for.
        fake_bin = _fake_mise(tmp_path, f"""
case "$1" in
  upgrade) shift; printf '%s\\n' "$@" > {calls} ;;
  ls) n=0; while read -r p; do n=$((n+1)); echo "$p  9.$n.0"; done < {calls}; echo "unasked  0.0.1" ;;
esac""")
        claude = fake_bin / "claude"
        claude.write_text('#!/usr/bin/env bash\n[ "$1" = --version ] && echo "claude 7.7.7"\nexit 0\n')
        claude.chmod(0o755)
        result = subprocess.run(
            [str(workspace_root / "core" / "scripts" / "upgrade-ai-tools")],
            capture_output=True, text=True,
            env={"PATH": f"{fake_bin}:/usr/bin:/bin", "HOME": str(tmp_path)},
        )
        assert result.returncode == 0, result.stderr
        return calls.read_text().split(), result.stdout

    def test_every_declared_tool_and_ollama_is_upgraded_and_no_pinned_one(self, workspace_root, tmp_path):
        upgraded, _ = self._upgrade(workspace_root, tmp_path)
        assert set(_declared_tools(workspace_root).split()) | {"ollama"} <= set(upgraded)
        assert not [p for p in upgraded if "sandbox-runtime" in p]

    def test_every_upgraded_tool_appears_in_the_version_report(self, workspace_root, tmp_path):
        upgraded, out = self._upgrade(workspace_root, tmp_path)
        report = out.split("Installed versions:", 1)[1]
        missing = [p for p in upgraded if not any(l.startswith(p + "  9.") for l in report.splitlines())]
        assert not missing, report
        assert "unasked" not in report
        assert "claude 7.7.7" in report
