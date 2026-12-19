"""copies.manifest_value reads `.aide/project.yaml` the way the runner's aide_manifest_get does, so a replay
lands a spec the way the board landed it."""
import json

import pytest

import copies


@pytest.mark.parametrize("line, expected", [
    ("codeLanding: pr", "pr"),
    ("codeLanding: pr # review on GitHub", "pr"),
    ('codeLanding: "pr" # review on GitHub', "pr"),
    ("codeLanding: 'pr' # review on GitHub", "pr"),
    ("codeLanding: # nothing set", ""),
    ('installCmd: export PATH="$HOME/bin:$PATH"; make#1', 'export PATH="$HOME/bin:$PATH"; make#1'),
    ("installCmd: 'it''s here'", "it's here"),
])
def test_a_manifest_scalar_is_read_as_the_runner_reads_it(tmp_path, line, expected):
    (tmp_path / ".aide").mkdir()
    (tmp_path / ".aide" / "project.yaml").write_text(f"name: x\n{line}\n")
    assert copies.manifest_value(tmp_path, line.split(":")[0]) == expected


def _runner_listing(core, tools):
    (core / "scripts" / "lib").mkdir(parents=True)
    (core / "scripts" / "lib" / "runnable-tools.json").write_text(json.dumps({"runnableTools": tools}))


def test_a_tool_the_exported_runner_lists_is_allowed(tmp_path):
    _runner_listing(tmp_path, ["claude", "codex"])

    copies.check_runnable_tools(tmp_path, "abc123", {"claude", "codex"})


def test_a_tool_the_exported_runner_does_not_list_is_refused_naming_the_tool_and_the_commit(tmp_path):
    _runner_listing(tmp_path, ["claude"])

    with pytest.raises(copies.Refusal) as refused:
        copies.check_runnable_tools(tmp_path, "abc123", {"claude", "opencode"})

    assert "opencode" in str(refused.value) and "abc123" in str(refused.value)


def test_a_runner_with_no_runnable_tools_file_takes_the_tools_replay_supports(tmp_path):
    copies.check_runnable_tools(tmp_path, "abc123", {"claude", "codex", "opencode", "antigravity", "fake-claude"})
