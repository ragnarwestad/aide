"""The question every tool's uninstaller asks before it removes anything:
only y or Y goes on, and a no exits with the status uninstall-all.sh reads
as "kept"."""
import subprocess

import pytest

DECLINED = 3


def ask(workspace_root, answer):
    helper = workspace_root / "core" / "scripts" / "_uninstall-confirm.sh"
    return subprocess.run(
        ["bash", "-c", f'source "{helper}"; aide_confirm_or_abort; echo went-on'],
        input=answer, capture_output=True, text=True,
    )


@pytest.mark.parametrize("answer", ["y\n", "Y\n"])
def test_yes_goes_on(workspace_root, answer):
    proc = ask(workspace_root, answer)
    assert proc.returncode == 0
    assert "went-on" in proc.stdout
    assert "Aborted" not in proc.stdout


@pytest.mark.parametrize("answer", ["n\n", "\n", "yes\n", ""])
def test_anything_else_aborts_as_declined(workspace_root, answer):
    proc = ask(workspace_root, answer)
    assert proc.returncode == DECLINED
    assert "❌ Aborted" in proc.stdout
    assert "went-on" not in proc.stdout


@pytest.mark.parametrize("tool", ["claude-code", "copilot", "codex", "opencode", "antigravity"])
def test_the_uninstaller_stops_before_removing_anything_on_no(workspace_root, tmp_path, tool):
    script = workspace_root / "core" / "implementations" / tool / "uninstall.sh"
    proc = subprocess.run(
        ["bash", str(script)], input="n\n", capture_output=True, text=True,
        env={"HOME": str(tmp_path), "PATH": "/usr/bin:/bin"},
    )
    assert proc.returncode == DECLINED
    assert proc.stdout.rstrip().endswith("❌ Aborted")
