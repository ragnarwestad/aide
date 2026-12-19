"""uninstall-all.sh removes the shared scripts, the PATH block and the shared
skills only when every tool was removed: a tool that was kept, or whose
removal failed, still depends on them."""
import shutil
import subprocess

import pytest

TOOLS = 5  # core/scripts/lib/ai-tools/tools.txt


def uninstall_all(workspace_root, home, answers):
    shared = home / ".local" / "bin" / "aide-run-spec"
    shared.parent.mkdir(parents=True, exist_ok=True)
    shared.write_text("#!/bin/bash\n")
    proc = subprocess.run(
        ["bash", str(workspace_root / "uninstall-all.sh")],
        input="".join(a + "\n" for a in answers), capture_output=True, text=True,
        env={"HOME": str(home), "PATH": "/usr/bin:/bin"}, timeout=60,
    )
    return proc, shared


def test_saying_no_to_every_tool_keeps_the_shared_scripts(workspace_root, tmp_path):
    proc, shared = uninstall_all(workspace_root, tmp_path, ["n"] * TOOLS)
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert shared.exists()
    assert "Kept tools: claude-code copilot codex opencode antigravity" in proc.stdout


def test_keeping_one_tool_keeps_the_shared_scripts(workspace_root, tmp_path):
    proc, shared = uninstall_all(workspace_root, tmp_path, ["y", "n", "y", "y", "y"])
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert shared.exists()
    assert "Kept tools: copilot" in proc.stdout


def test_removing_every_tool_removes_the_shared_scripts(workspace_root, tmp_path):
    proc, shared = uninstall_all(workspace_root, tmp_path, ["y"] * TOOLS)
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert not shared.exists()


@pytest.mark.skipif(shutil.which("jq") is None, reason="the OpenCode cleanup needs jq")
def test_a_failed_removal_keeps_the_shared_scripts_and_fails(workspace_root, tmp_path):
    opencode = tmp_path / ".config" / "opencode"
    opencode.mkdir(parents=True)
    (opencode / "opencode.json").write_text("{ not json")
    (opencode / ".aide-claude-md").write_text("added\n")
    proc, shared = uninstall_all(workspace_root, tmp_path, ["y"] * TOOLS)
    assert proc.returncode == 1
    assert shared.exists()
    assert "Failed: opencode" in proc.stdout


@pytest.mark.parametrize("tool, config", [
    ("claude-code", (".claude", "settings.json")),
    ("codex", (".codex", "hooks.json")),
])
def test_hooks_that_cannot_be_removed_keep_what_they_run(workspace_root, tmp_path, tool, config):
    cfg = tmp_path.joinpath(*config)
    cfg.parent.mkdir(parents=True)
    cfg.write_text("{ not json")
    hook = tmp_path / ".codex" / "hooks" / "aide-guard.sh"
    hook.parent.mkdir(parents=True)
    hook.write_text("#!/bin/bash\n")
    proc, shared = uninstall_all(workspace_root, tmp_path, ["y"] * TOOLS)
    assert proc.returncode == 1, proc.stdout + proc.stderr
    assert cfg.read_text() == "{ not json"
    assert shared.exists()
    assert f"Failed: {tool}" in proc.stdout
    if tool == "codex":
        assert hook.exists()
