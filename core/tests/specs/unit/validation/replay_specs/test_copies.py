"""copies.manifest_value reads `.aide/project.yaml` the way the runner's aide_manifest_get does, so a replay
lands a spec the way the board landed it."""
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
