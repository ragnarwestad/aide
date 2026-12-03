"""aide's rules as Antigravity's global rules
(core/implementations/antigravity/_rules.sh): agy cuts every rule file at
24,000 bytes, so core/AGENTS.md goes into ~/.gemini/config/rules/ in parts,
one per top-level heading, each one a rule agy applies to every turn.
"""

import subprocess

import pytest

LIMIT = 24000


@pytest.fixture
def helper(workspace_root):
    return workspace_root / "core" / "implementations" / "antigravity" / "_rules.sh"


def _call(helper, function, rules_dir, source=None):
    env = {"PATH": "/usr/bin:/bin", "HOME": str(rules_dir.parent)}
    if source is not None:
        env["AIDE_INSTRUCTIONS_SOURCE"] = str(source)
    return subprocess.run(["bash", "-c", f'source "{helper}"; {function} "{rules_dir}"'],
                          capture_output=True, text=True, env=env, timeout=30)


def _parts(rules_dir):
    return sorted(rules_dir.glob("aide-rules-*.md"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))


def test_the_real_rules_arrive_whole_in_parts_agy_reads_whole(helper, workspace_root, tmp_path):
    rules = tmp_path / "rules"
    result = _call(helper, "install_antigravity_rules", rules, workspace_root / "core" / "AGENTS.md")
    assert result.returncode == 0, result.stdout + result.stderr
    parts = _parts(rules)
    assert len(parts) > 1
    header = "---\ntrigger: always_on\n---\n\n"
    bodies = []
    for part in parts:
        text = part.read_text()
        assert text.startswith(header), part.name
        assert len(text.encode()) <= LIMIT, f"{part.name} is over agy's {LIMIT} bytes"
        bodies.append(text[len(header):])
    assert "".join(bodies) == (workspace_root / "core" / "AGENTS.md").read_text()
    assert "⚠️" not in result.stdout


def test_a_heading_inside_a_code_block_starts_no_part(helper, tmp_path):
    source = tmp_path / "AGENTS.md"
    source.write_text("# Intro\n\n# Rule\n\n```bash\n# a comment\n```\n")
    rules = tmp_path / "rules"
    assert _call(helper, "install_antigravity_rules", rules, source).returncode == 0
    assert [p.name for p in _parts(rules)] == ["aide-rules-1.md", "aide-rules-2.md"]


def test_a_part_over_agy_s_limit_is_reported(helper, tmp_path):
    source = tmp_path / "AGENTS.md"
    source.write_text("# Big\n" + "x" * (LIMIT + 10) + "\n")
    result = _call(helper, "install_antigravity_rules", tmp_path / "rules", source)
    assert result.returncode == 0
    assert f"agy reads only its first {LIMIT}" in result.stdout


def test_an_install_replaces_its_own_parts_and_keeps_the_users(helper, tmp_path):
    rules = tmp_path / "rules"
    rules.mkdir()
    (rules / "mine.md").write_text("My rule.\n")
    (rules / "aide-rules-9.md").write_text("left from a longer AGENTS.md\n")
    source = tmp_path / "AGENTS.md"
    source.write_text("# One\n")
    assert _call(helper, "install_antigravity_rules", rules, source).returncode == 0
    assert sorted(p.name for p in rules.iterdir()) == ["aide-rules-1.md", "mine.md"]


def test_an_uninstall_removes_only_aide_s_parts(helper, tmp_path):
    rules = tmp_path / "rules"
    rules.mkdir()
    (rules / "mine.md").write_text("My rule.\n")
    (rules / "aide-rules-1.md").write_text("aide\n")
    result = _call(helper, "uninstall_antigravity_rules", rules)
    assert result.returncode == 0
    assert [p.name for p in rules.iterdir()] == ["mine.md"]
