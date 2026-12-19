"""Codex shows the model each skill's description, so it picks Aide's skills.

Codex leaves skill descriptions out of what the model sees unless
`features.omit_skill_descriptions` is false in ~/.codex/config.toml; the
model then has only a skill's name to pick it by. The installer sets the key
through lib/skill-descriptions.sh, keeps a value the user already chose, and
the uninstaller takes back only the lines it wrote.
"""
import os
import subprocess

import pytest

tomllib = pytest.importorskip("tomllib")

CODEX = "core/implementations/codex"
MARK = "# Written by the aide Codex installer, and removed by its uninstaller."

EXISTING = """model = "gpt-5"

[projects."/home/user/app"]
trust_level = "trusted"
"""

WITH_FEATURES = """model = "gpt-5"

[features]
memories = true

[projects."/home/user/app"]
trust_level = "trusted"
"""


def _run(workspace_root, tmp_path, function, config=None):
    cfg = tmp_path / ".codex" / "config.toml"
    if config is not None:
        cfg.parent.mkdir(parents=True, exist_ok=True)
        cfg.write_text(config)
    lib = workspace_root / CODEX / "lib" / "skill-descriptions.sh"
    result = subprocess.run(
        ["bash", "-c", f'set -e; source "$1"; {function} "$2"', "bash", str(lib), str(cfg)],
        capture_output=True, text=True, env={**os.environ, "HOME": str(tmp_path)}, timeout=10,
    )
    assert result.returncode == 0, result.stderr
    return cfg, result.stdout


def _omit(cfg):
    return tomllib.loads(cfg.read_text())["features"]["omit_skill_descriptions"]


@pytest.mark.codex
class TestSkillDescriptions:
    def test_a_missing_config_is_made_with_the_key(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_skill_descriptions")
        assert _omit(cfg) is False

    def test_an_existing_config_keeps_its_keys_and_tables(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_skill_descriptions", EXISTING)
        parsed = tomllib.loads(cfg.read_text())
        assert parsed["features"]["omit_skill_descriptions"] is False
        assert parsed["model"] == "gpt-5"
        assert parsed["projects"]["/home/user/app"] == {"trust_level": "trusted"}

    def test_a_features_table_the_user_has_gains_the_key(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_skill_descriptions", WITH_FEATURES)
        parsed = tomllib.loads(cfg.read_text())
        assert parsed["features"] == {"memories": True, "omit_skill_descriptions": False}
        assert parsed["projects"]["/home/user/app"] == {"trust_level": "trusted"}

    def test_installing_twice_writes_the_key_once(self, workspace_root, tmp_path):
        _run(workspace_root, tmp_path, "install_codex_skill_descriptions", EXISTING)
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_skill_descriptions")
        assert _omit(cfg) is False
        assert cfg.read_text().count("omit_skill_descriptions") == 1

    def test_a_value_the_user_chose_is_kept_and_named(self, workspace_root, tmp_path):
        own = WITH_FEATURES.replace("memories = true", "omit_skill_descriptions = true")
        cfg, out = _run(workspace_root, tmp_path, "install_codex_skill_descriptions", own)
        assert cfg.read_text() == own
        assert "omit_skill_descriptions" in out

    def test_a_features_table_set_inline_is_left_alone(self, workspace_root, tmp_path):
        own = "features = { memories = true }\n" + EXISTING
        cfg, out = _run(workspace_root, tmp_path, "install_codex_skill_descriptions", own)
        assert cfg.read_text() == own
        assert "omit_skill_descriptions" in out

    def test_uninstall_takes_back_only_its_own_lines(self, workspace_root, tmp_path):
        for config in (EXISTING, WITH_FEATURES):
            _run(workspace_root, tmp_path, "install_codex_skill_descriptions", config)
            cfg, _ = _run(workspace_root, tmp_path, "uninstall_codex_skill_descriptions")
            assert cfg.read_text() == config

    def test_uninstall_keeps_what_was_added_after_the_key(self, workspace_root, tmp_path):
        cfg, _ = _run(workspace_root, tmp_path, "install_codex_skill_descriptions", EXISTING)
        cfg.write_text(cfg.read_text() + "memories = true\n")
        _run(workspace_root, tmp_path, "uninstall_codex_skill_descriptions")
        parsed = tomllib.loads(cfg.read_text())
        assert parsed["features"] == {"memories": True}

    def test_uninstall_leaves_a_value_the_user_chose(self, workspace_root, tmp_path):
        own = EXISTING + "\n[features]\nomit_skill_descriptions = false\n"
        cfg, _ = _run(workspace_root, tmp_path, "uninstall_codex_skill_descriptions", own)
        assert cfg.read_text() == own

    def test_the_installer_sets_it_and_the_uninstaller_removes_it(self, tmp_path, run_installer):
        result = run_installer(f"{CODEX}/install.sh", home=tmp_path)
        assert result.returncode == 0, result.stdout + result.stderr
        cfg = tmp_path / ".codex" / "config.toml"
        assert _omit(cfg) is False

        result = run_installer(f"{CODEX}/uninstall.sh", home=tmp_path, stdin="y\n")
        assert result.returncode == 0, result.stdout + result.stderr
        assert MARK not in (cfg.read_text() if cfg.exists() else "")
