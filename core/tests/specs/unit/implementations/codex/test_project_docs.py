"""Codex reads every project's instructions, and reads them whole.

Codex reads only AGENTS.md as project instructions unless
`project_doc_fallback_filenames` in ~/.codex/config.toml names other files,
and it reads at most `project_doc_max_bytes` of a project's AGENTS.md files
together, 32768 by default, dropping the rest without a word. The installer
sets both keys through lib/project-docs.sh, keeps a value the user already
chose, and the uninstaller takes back only the lines it wrote.
"""
import os
import subprocess

import pytest

tomllib = pytest.importorskip("tomllib")

EXISTING = """model = "gpt-5"

[projects."/home/user/app"]
trust_level = "trusted"
"""

# What an earlier installer left: the fallback alone, under its comment.
FALLBACK_ONLY = (
    "# Written by the aide Codex installer, and removed by its uninstaller.\n"
    'project_doc_fallback_filenames = ["CLAUDE.md"]\n' + EXISTING
)


def _run(workspace_root, tmp_path, function, config=None):
    cfg = tmp_path / ".codex" / "config.toml"
    if config is not None:
        cfg.parent.mkdir(parents=True, exist_ok=True)
        cfg.write_text(config)
    lib = workspace_root / "core" / "implementations" / "codex" / "lib" / "project-docs.sh"
    result = subprocess.run(
        ["bash", "-c", f'set -e; source "$1"; {function} "$2"', "bash", str(lib), str(cfg)],
        capture_output=True, text=True, env={**os.environ, "HOME": str(tmp_path)}, timeout=10,
    )
    assert result.returncode == 0, result.stderr
    return cfg, result.stdout


@pytest.mark.codex
class TestProjectDocs:
    def test_a_missing_config_is_made_with_both_keys(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_project_docs")
        parsed = tomllib.loads(cfg.read_text())
        assert parsed["project_doc_fallback_filenames"] == ["CLAUDE.md"]
        assert parsed["project_doc_max_bytes"] == 65536

    def test_an_existing_config_keeps_its_keys_and_tables(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_project_docs", EXISTING)
        parsed = tomllib.loads(cfg.read_text())
        assert parsed["project_doc_fallback_filenames"] == ["CLAUDE.md"]
        assert parsed["project_doc_max_bytes"] == 65536
        assert parsed["model"] == "gpt-5"
        assert parsed["projects"]["/home/user/app"]["trust_level"] == "trusted"
        assert "project_doc_max_bytes" not in parsed["projects"]["/home/user/app"]

    def test_a_config_an_earlier_install_wrote_gains_the_limit(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_project_docs", FALLBACK_ONLY)
        text = cfg.read_text()
        assert tomllib.loads(text)["project_doc_max_bytes"] == 65536
        assert text.count("project_doc_fallback_filenames") == 1

    def test_installing_twice_writes_each_key_once(self, workspace_root, tmp_path):
        _run(workspace_root, tmp_path, "install_codex_project_docs", EXISTING)
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_project_docs")
        assert cfg.read_text().count("project_doc_fallback_filenames") == 1
        assert cfg.read_text().count("project_doc_max_bytes") == 1

    def test_a_fallback_the_user_chose_is_kept_and_named(self, workspace_root, tmp_path):
        own = 'project_doc_fallback_filenames = ["TEAM.md"]\n' + EXISTING
        cfg, out = _run(workspace_root, tmp_path, "install_codex_project_docs", own)
        assert tomllib.loads(cfg.read_text())["project_doc_fallback_filenames"] == ["TEAM.md"]
        assert "CLAUDE.md" in out

    def test_a_limit_the_user_chose_is_kept_and_named(self, workspace_root, tmp_path):
        own = "project_doc_max_bytes = 16384\n" + EXISTING
        cfg, out = _run(workspace_root, tmp_path, "install_codex_project_docs", own)
        assert tomllib.loads(cfg.read_text())["project_doc_max_bytes"] == 16384
        assert "project_doc_max_bytes" in out

    def test_uninstall_takes_back_only_its_own_lines(self, workspace_root, tmp_path):
        _run(workspace_root, tmp_path, "install_codex_project_docs", EXISTING)
        cfg, _ = _run(workspace_root, tmp_path, "uninstall_codex_project_docs")
        assert cfg.read_text() == EXISTING

    def test_uninstall_takes_back_what_an_earlier_install_wrote(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "uninstall_codex_project_docs", FALLBACK_ONLY)
        assert cfg.read_text() == EXISTING

    def test_uninstall_leaves_values_the_user_chose(self, workspace_root, tmp_path):
        own = 'project_doc_fallback_filenames = ["CLAUDE.md"]\nproject_doc_max_bytes = 65536\n' + EXISTING
        cfg, _ = _run(workspace_root, tmp_path, "uninstall_codex_project_docs", own)
        assert cfg.read_text() == own
