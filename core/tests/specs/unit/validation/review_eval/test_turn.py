"""scripts/review_eval/__main__.py: one review, verification or judge session."""
import os

import probe
import pytest


@pytest.mark.parametrize("tool", ["claude", "codex"])
def test_a_session_past_its_limit_is_stopped_and_reports_no_defects(review_eval, tmp_path, monkeypatch, tool):
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    stub = bin_dir / tool
    stub.write_text("#!/bin/sh\nexec sleep 5\n")
    stub.chmod(0o755)
    monkeypatch.setenv("PATH", f"{bin_dir}{os.pathsep}{os.environ['PATH']}")
    monkeypatch.setattr(probe, "LIMIT_SEC", 0.2)

    assert review_eval.turn(tool, "m", "text", tmp_path, tmp_path / "review") == ""
    assert "stopped after" in (tmp_path / "review.err").read_text()
