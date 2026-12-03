"""The fourth tool: what Antigravity's CLI (`agy`) is told on its command
line, how it is handed its prompt, what the runner reads back from its
stream, and the sandbox it runs in.

agy differs from the others in four ways that each get a test here: its
print mode takes the prompt as stream-json on stdin, a resumed
conversation's closing `result` counts the whole conversation, its text
arrives in pieces a step mark can be split across, and it keeps its
sign-in in a file only when it believes it runs over SSH.
"""

import json

from ...conftest import run
from ..run_spec_results import (
    ANTIGRAVITY_CONVERSATION_ID,
    ANTIGRAVITY_MODEL,
    ANTIGRAVITY_STREAM_OK,
    ANTIGRAVITY_TOTALS,
    agy_said,
    antigravity_failed,
    emits,
)
from .sandbox.test_aide_run_spec_srt import _turns


def _agy(runner, workspace, fake_antigravity, stream=ANTIGRAVITY_STREAM_OK, **kwargs):
    kwargs.setdefault("permission_mode", "acceptEdits")
    agy = fake_antigravity(emits(stream))
    return run(runner, workspace, tool="antigravity", antigravity=agy, return_stderr=True, **kwargs)


def test_an_antigravity_turn_counts_the_tokens_of_its_own_calls_not_the_conversation(
    runner, workspace, fake_antigravity
):
    rc, out, _, stderr = _agy(runner, workspace, fake_antigravity)
    assert rc == 0, out
    assert "unbound variable" not in stderr
    assert out["tool"] == "antigravity"
    assert out["terminalReason"] == "completed", out
    assert out["sessionId"] == ANTIGRAVITY_CONVERSATION_ID
    assert out["modelId"] == ANTIGRAVITY_MODEL
    # agy names no dollar figure, so none is reported.
    assert "costUsd" not in out
    tokens = out["tokens"]
    # Thinking is billed as output, and counted there.
    assert {k: tokens[k] for k in ANTIGRAVITY_TOTALS} == ANTIGRAVITY_TOTALS
    assert tokens["total"] == sum(ANTIGRAVITY_TOTALS.values())


def test_the_prompt_reaches_agy_as_one_stream_json_message(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity)
    assert rc == 0, out
    lines = fake_antigravity.prompt_log.read_text().splitlines()
    assert len(lines) == 1, lines
    message = json.loads(lines[0])
    assert message["event"] == "user"
    assert "aide-analyze" in message["message"]["content"]
    argv = fake_antigravity.calls.read_text().split()
    for flag in ("--input-format", "--output-format"):
        assert argv[argv.index(flag) + 1] == "stream-json", argv
    assert "-p" not in argv and "--print" not in argv


def test_every_mode_skips_agy_s_approvals_and_leaves_the_boundary_to_srt(runner, workspace, fake_antigravity):
    for mode in ("bypassPermissions", "acceptEdits", "plan", "default"):
        rc, out, _, _ = _agy(runner, workspace, fake_antigravity, permission_mode=mode)
        assert rc == 0, (mode, out)
        assert "--dangerously-skip-permissions" in fake_antigravity.calls.read_text().splitlines()[-1], mode
        assert "--sandbox" not in fake_antigravity.calls.read_text()


def test_the_model_is_passed_by_name(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity, model="gemini-4-hydrogen-high")
    assert rc == 0, out
    argv = fake_antigravity.calls.read_text().split()
    assert argv[argv.index("--model") + 1] == "gemini-4-hydrogen-high"


def test_agy_keeps_its_sign_in_in_a_file_and_does_not_update_itself(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity)
    assert rc == 0, out
    env = fake_antigravity.env_log.read_text()
    assert "SSH_CONNECTION=127.0.0.1 0 127.0.0.1 0" in env, env
    assert "AGY_CLI_DISABLE_AUTO_UPDATE=true" in env, env


def test_an_antigravity_turn_runs_in_srt_with_a_terminal_and_its_own_sign_in(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity, permission_mode="bypassPermissions")
    assert rc == 0, out
    ((argv, settings),) = _turns(workspace)
    assert argv[3].endswith("fake-agy"), argv
    assert settings["allowPty"] is True
    assert settings["enableWeakerNetworkIsolation"] is True
    fs = settings["filesystem"]
    assert "~/.gemini/antigravity-cli/antigravity-oauth-token" not in fs["denyRead"]
    assert "~/.gemini/antigravity-cli" in fs["allowWrite"]
    assert "~/Library/Keychains" in fs["denyRead"] and "~/.codex/auth.json" in fs["denyRead"]
    for path in ("~/.gemini/config", "~/.gemini/GEMINI.md", "~/.gemini/skills",
                 "~/.gemini/antigravity-cli/settings.json", "~/.gemini/antigravity-cli/skills"):
        assert path in fs["denyWrite"], path
    assert "*.googleapis.com" in settings["network"]["allowedDomains"]


def test_another_tool_s_turn_cannot_read_agy_s_sign_in(runner, workspace, fake_codex):
    from ..run_spec_results import CODEX_STREAM_OK

    rc, out, _ = run(runner, workspace, tool="codex", codex=fake_codex(emits(CODEX_STREAM_OK)),
                     permission_mode="bypassPermissions")
    assert rc == 0, out
    ((_, settings),) = _turns(workspace)
    assert "~/.gemini/antigravity-cli/antigravity-oauth-token" in settings["filesystem"]["denyRead"]
    assert "allowPty" not in settings


def test_an_error_result_fails_the_step_with_agy_s_own_words(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity,
                         stream=antigravity_failed("invalid model selection: model x is not recognized"))
    assert out["ok"] is False, out
    assert out["terminalReason"] == "cli-error", out
    assert "model x is not recognized" in json.dumps(out)
    assert out["sessionId"] == ANTIGRAVITY_CONVERSATION_ID


def test_a_spent_quota_is_a_provider_limit_with_its_reset(runner, workspace, fake_antigravity):
    error = ('googleapi: Error 429: You have exhausted your capacity on this model. QUOTA_EXHAUSTED '
             '[{"metadata":{"quotaResetTimeStamp":"2026-12-10T20:05:58Z"}}]')
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity, stream=antigravity_failed(error))
    assert out["terminalReason"] == "provider-limit", out
    assert out["providerLimit"] == {"tool": "antigravity", "window": "provider", "resetsAt": "2026-12-10T20:05:58Z"}


def test_another_error_is_no_limit(runner, workspace, fake_antigravity):
    rc, out, _, _ = _agy(runner, workspace, fake_antigravity,
                         stream=antigravity_failed("authentication failed or timed out"))
    assert out["terminalReason"] == "cli-error", out
    assert "providerLimit" not in out
    assert out["providerError"]["kind"] == "login", out


def test_a_step_mark_split_across_agy_s_pieces_is_recorded_whole(runner, workspace, fake_antigravity):
    start = "--- Step 1 of 2: Read the spec — started"
    done = "--- Step 1 of 2: Read the spec — done"
    events = [json.dumps(e) for e in agy_said(f"Reading.\n{start}\nThe spec is short.\n{done}", index=1)]
    stream = "\n".join(events + ANTIGRAVITY_STREAM_OK.splitlines()[-1:])
    rc, out, _, stderr = _agy(runner, workspace, fake_antigravity, stream=stream)
    assert rc == 0, out
    marks = [line for line in stderr.splitlines() if "--- Step 1 of 2" in line]
    assert len(marks) == 2 and marks[0].endswith(start) and marks[1].endswith(done), marks


def test_a_missing_agy_refuses_by_name(runner, workspace, tmp_path):
    rc, out, _ = run(runner, workspace, tool="antigravity", antigravity=tmp_path / "no-such-agy")
    assert out["ok"] is False
    assert "cannot find agy" in out["error"]
