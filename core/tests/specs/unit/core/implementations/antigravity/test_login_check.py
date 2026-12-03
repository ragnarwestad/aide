"""report_antigravity_login (core/implementations/antigravity/_login-check.sh):
the installer's last step, which says whether agy is signed in where a step
can read it — the file it keeps its sign-in in when it believes it runs over
SSH — and, when not, how to sign in that way.

agy is a function handed down to the script: it lists models only when
asked with SSH_CONNECTION set, as agy does with a sign-in kept in that file.
"""

import subprocess

import pytest


@pytest.fixture
def helper(workspace_root):
    return workspace_root / "core" / "implementations" / "antigravity" / "_login-check.sh"


def _run(helper, signed_in=None):
    env = {"PATH": "/usr/bin:/bin", "HOME": "/nonexistent"}
    if signed_in is not None:
        file_kept = 'test -n "$SSH_CONNECTION"' if signed_in else "false"
        env["BASH_FUNC_agy%%"] = (
            f'() {{ [ "$1" = models ] && {file_kept} && [ "$AGY_CLI_DISABLE_AUTO_UPDATE" = true ] '
            '&& echo "gemini-4-hydrogen-low\tGemini" && return 0; echo "Please sign in" >&2; return 1; }'
        )
    return subprocess.run(["bash", "-c", f'source "{helper}"; report_antigravity_login'],
                          capture_output=True, text=True, env=env, timeout=30)


def test_a_sign_in_a_step_can_read_is_reported_as_such(helper):
    result = _run(helper, signed_in=True)
    assert "Signed in where a step can read it" in result.stdout


def test_no_such_sign_in_is_reported_with_the_command_that_makes_it(helper):
    result = _run(helper, signed_in=False)
    assert "Not signed in" in result.stdout
    assert "SSH_CONNECTION='127.0.0.1 0 127.0.0.1 0' AGY_CLI_DISABLE_AUTO_UPDATE=true agy acp --login" in result.stdout


def test_without_agy_nothing_is_claimed_about_the_sign_in(helper):
    result = _run(helper)
    assert "Signed in" not in result.stdout and "Not signed in" not in result.stdout
