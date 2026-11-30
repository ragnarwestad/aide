"""Each spec command reads its options the same way before and after its
libraries load: an option that takes a value consumes the next argument,
even one that looks like an option."""

import json
import shutil
import subprocess

import pytest


# Per command: the options that take a value, and the ones that do not,
# plus a library whose absence leaves only the early argument pass running.
VALUE_OPTIONS = {
    "aide-create-spec": (
        "--specs-root", "--title", "--description", "--given-description",
        "--depends-on", "--criteria-checks", "--choose-approach",
        "--result-file", "--folder", "--folder-name",
    ),
    "aide-archive-spec": (
        "--project-dir", "--spec", "--specs-dir", "--result-file",
        "--group-members",
    ),
    "aide-close-spec": (
        "--project-dir", "--spec", "--specs-dir", "--reason", "--result-file",
    ),
    "aide-write-spec": ("--specs-root", "--folder", "--file", "--result-file"),
}
FLAG_OPTIONS = {
    "aide-create-spec": ("--acceptance-not-required", "--assign-number"),
}
LIBRARY = {
    "aide-create-spec": "lib/create-spec/assign-number.sh",
    "aide-archive-spec": "lib/spec-commands/find-spec.sh",
    "aide-close-spec": "lib/spec-commands/find-spec.sh",
    "aide-write-spec": "lib/spec-result.sh",
}

VALUE_CASES = tuple(
    (command, option) for command, options in VALUE_OPTIONS.items() for option in options
)
FLAG_CASES = tuple(
    (command, option) for command, options in FLAG_OPTIONS.items() for option in options
)


@pytest.fixture
def scripts(workspace_root):
    return workspace_root / "core" / "scripts"


@pytest.fixture
def scripts_without_library(scripts, tmp_path):
    def make(command):
        copied = tmp_path / "scripts"
        shutil.copytree(scripts, copied)
        (copied / LIBRARY[command]).unlink()
        return copied
    return make


def run(command, *args, cwd):
    return subprocess.run(
        [str(command), *args], capture_output=True, text=True, cwd=cwd, timeout=20,
    )


@pytest.mark.parametrize(("command", "option"), VALUE_CASES)
def test_help_text_given_as_an_option_value_is_not_a_help_request(
    scripts, tmp_path, command, option,
):
    result = run(scripts / command, option, "--help", cwd=tmp_path)

    assert not result.stdout.startswith("Usage:")
    assert result.returncode == 2
    assert json.loads(result.stdout)["terminalReason"] == "refused"


@pytest.mark.parametrize(("command", "option"), VALUE_CASES)
def test_the_early_pass_also_reads_help_text_as_an_option_value(
    scripts_without_library, tmp_path, command, option,
):
    copied = scripts_without_library(command)

    result = run(copied / command, option, "--help", cwd=tmp_path)

    assert result.returncode == 2
    assert LIBRARY[command] in json.loads(result.stdout)["error"]


@pytest.mark.parametrize(("command", "option"), FLAG_CASES)
def test_an_option_without_a_value_leaves_the_next_argument_alone(
    scripts_without_library, tmp_path, command, option,
):
    copied = scripts_without_library(command)

    result = run(copied / command, option, "--help", cwd=tmp_path)

    assert result.returncode == 0
    assert result.stdout.startswith("Usage:")


@pytest.mark.parametrize(("command", "option"), VALUE_CASES)
def test_an_option_missing_its_value_is_refused(scripts, tmp_path, command, option):
    result = run(scripts / command, option, cwd=tmp_path)

    assert result.returncode == 2
    assert json.loads(result.stdout)["terminalReason"] == "refused"
