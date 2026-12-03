"""What a run reports back: the result JSON a stand-in prints, the usage
shapes each tool records it in, and the stream a run keeps while it
works.

Split out of conftest.py 2026-09-04; unchanged, and each keeps its name.
"""

import json
import shlex


RESULT_OK = {
    "type": "result", "subtype": "success", "is_error": False,
    "session_id": "ee80227f-510c-45e9-bfbf-c5124f7761c0",
    "total_cost_usd": 0.5357, "num_turns": 1, "terminal_reason": "completed",
    "result": "done",
}


# What a real result event carries beside the cost, read off an actual
# transcript on this machine (2026-08-19, `claude` 2.1.x): `modelUsage`
# is the SESSION's total, keyed by model and named in camelCase, while
# the flat `usage` block is the last turn's alone. Two models here on
# purpose — a run that switched model mid-session has a block each, and
# reading only the first would under-report every one of them.
MODEL_USAGE = {
    "claude-opus-5": {
        "inputTokens": 86, "outputTokens": 60258,
        "cacheReadInputTokens": 4492445, "cacheCreationInputTokens": 383592,
        "webSearchRequests": 0, "costUSD": 3.93,
    },
    "claude-haiku-4-5": {
        "inputTokens": 14, "outputTokens": 742,
        "cacheReadInputTokens": 5555, "cacheCreationInputTokens": 408,
        "webSearchRequests": 0, "costUSD": 0.01,
    },
}


# The same event's flat block: snake_case, and only what the LAST turn
# used. It is the fallback, never the first choice.
FLAT_USAGE = {
    "input_tokens": 54, "output_tokens": 22054,
    "cache_read_input_tokens": 3177754, "cache_creation_input_tokens": 107458,
    "service_tier": "standard",
}


# --- The same fixture pattern, for the second tool ------------------
#
# Codex's non-interactive mode (`codex exec --json`) writes JSONL to
# stdout the way `claude -p --output-format stream-json` does, but the
# events are a different shape: a `thread.started` carrying Codex's own
# thread id, `item.*` events for what it did, and a closing
# `turn.completed` carrying the usage block. Every field below was read
# off the installed CLI (`codex-cli 0.147.0`, 2026-08-20) rather than
# assumed — the event names and the four `usage` keys are in the
# binary's own strings.
CODEX_USAGE = {
    "input_tokens": 4210,
    "cached_input_tokens": 3900,
    "cache_write_input_tokens": 150,
    "output_tokens": 812,
    "reasoning_output_tokens": 640,
}


CODEX_THREAD_ID = "0199f4c2-6d1a-7c31-9f0e-2b7a5c8d1e44"


def emits(stream: str) -> str:
    """A fake-binary body that consumes the prompt and prints `stream`
    verbatim. One `printf` argument per line: a single quoted blob would
    reach bash with its `\\n` escapes intact and print one long line,
    which parses as nothing at all."""
    args = " ".join(shlex.quote(l) for l in stream.split("\n"))
    return f"cat > /dev/null; printf '%s\\n' {args}"


CODEX_STREAM_OK = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "turn.started"},
        {"type": "item.completed", "item": {"id": "item_0", "item_type": "agent_message", "text": "done"}},
        {"type": "turn.completed", "usage": CODEX_USAGE},
    ]
)


CODEX_STREAM_FAILED = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "turn.failed", "error": {"message": "the model refused the turn"}},
    ]
)


# What Codex says when the provider has no room for the chosen model: an
# `error` event, then a `turn.failed` carrying the same sentence, and exit 1.
AT_CAPACITY_MESSAGE = "Selected model is at capacity. Please try a different model."

CODEX_STREAM_AT_CAPACITY = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "error", "message": AT_CAPACITY_MESSAGE},
        {"type": "turn.failed", "error": {"message": AT_CAPACITY_MESSAGE}},
    ]
)


# The same stop with the `turn.failed` missing: the `error` event alone ends it.
CODEX_STREAM_AT_CAPACITY_NO_TURN = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "error", "message": AT_CAPACITY_MESSAGE},
    ]
)


# What Codex says when the account's usage is already spent as the turn
# starts: an `error` event, then a `turn.failed` with the same sentence.
# No request is made, so its session file holds no full window to read.
USAGE_LIMIT_MESSAGE = (
    "You\u2019ve hit your usage limit. Upgrade to Pro (https://chatgpt.com/explore/pro), visit "
    "https://chatgpt.com/settings/usage to purchase more credits or try again at 3:42 PM."
)

CODEX_STREAM_USAGE_LIMIT = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "turn.started"},
        {"type": "error", "message": USAGE_LIMIT_MESSAGE},
        {"type": "turn.failed", "error": {"message": USAGE_LIMIT_MESSAGE}},
    ]
)


# An at-capacity error early on that Codex got past: the turn completes.
CODEX_STREAM_RECOVERED = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "error", "message": AT_CAPACITY_MESSAGE},
        {"type": "item.completed", "item": {"id": "item_0", "item_type": "agent_message", "text": "done"}},
        {"type": "turn.completed", "usage": CODEX_USAGE},
    ]
)


STREAM_NOISE = [
    {"type": "system", "subtype": "init", "cwd": "/x"},
    {"type": "assistant", "message": {"content": [{"type": "text", "text": "Reading queue.ts"}]}},
]


def init_event(model="claude-opus-5-5"):
    """The `system`/`init` event Claude Code writes first in every run; its
    `model` is the id the alias resolved to (read off a real log)."""
    event = {"type": "system", "subtype": "init", "cwd": "/x", "session_id": "s"}
    if model is not None:
        event["model"] = model
    return event


def stream_body(result, before=STREAM_NOISE, after=None, exit_code=0):
    """A fake claude that emits NDJSON the way --output-format
    stream-json does: many events, the result among them."""
    lines = "".join(f"echo '{json.dumps(e)}'\n" for e in before)
    lines += f"echo '{json.dumps(result)}'\n"
    for e in after or []:
        lines += f"echo '{json.dumps(e)}'\n"
    return "cat > /dev/null\n" + lines + f"exit {exit_code}"


RESULT_ERROR = {
    "type": "result", "subtype": "error_during_execution", "is_error": True,
    "session_id": "3f1d5b0e-9a2c-4d21-8b77-2e6a4c9d1f30",
    "total_cost_usd": 0.1042, "terminal_reason": "error",
    "errors": ["the project's tests are red after the merge"],
}


OPENCODE_SESSION_ID = "ses_f5706d229ffeybcta39ML4GY02"


def _opencode_step(cost, input_t, output_t, reasoning_t, cache_read, cache_write):
    """One `step_finish` part, in the shape opencode 1.18.31 emits."""
    return {
        "type": "step_finish",
        "sessionID": OPENCODE_SESSION_ID,
        "part": {
            "type": "step-finish",
            "reason": "stop",
            "cost": cost,
            "tokens": {
                "input": input_t,
                "output": output_t,
                "reasoning": reasoning_t,
                "cache": {"read": cache_read, "write": cache_write},
            },
        },
    }


# THREE steps, deliberately: opencode closes no turn with one summary
# event, so a run's totals are the sum over every `step_finish` it
# emitted. A fixture with a single step would pass just as well against
# code that read the last event alone.
OPENCODE_STEPS = [
    _opencode_step(0.0125, 1200, 40, 10, 0, 800),
    _opencode_step(0.0400, 3400, 120, 60, 5000, 0),
    _opencode_step(0.0075, 900, 35, 5, 2500, 0),
]

OPENCODE_TOTALS = {
    "cost": 0.06,
    "input": 5500,
    "output": 270,
    "cacheRead": 7500,
    "cacheCreation": 800,
}


OPENCODE_STREAM_OK = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "step_start", "sessionID": OPENCODE_SESSION_ID, "part": {"type": "step-start"}},
        OPENCODE_STEPS[0],
        {
            "type": "tool_use",
            "sessionID": OPENCODE_SESSION_ID,
            "part": {"type": "tool", "tool": "read"},
        },
        OPENCODE_STEPS[1],
        {
            "type": "text",
            "sessionID": OPENCODE_SESSION_ID,
            "part": {"type": "text", "text": "done"},
        },
        OPENCODE_STEPS[2],
    ]
)


OPENCODE_STREAM_FAILED = "\n".join(
    json.dumps(e)
    for e in [
        {
            "type": "error",
            "sessionID": OPENCODE_SESSION_ID,
            "error": {
                "name": "UnknownError",
                "data": {"message": "the model refused the turn"},
            },
        }
    ]
)


ANTIGRAVITY_CONVERSATION_ID = "b1f0bb87-4610-433c-ad0b-7f803dbb15d2"
ANTIGRAVITY_MODEL = "gemini-4-hydrogen-low"


def _agy_step(index, state, step_type, **fields):
    """One `step_update`, in the shape agy 1.5.23 emits."""
    return {"event": "step_update", "step_update": {
        "conversation_id": ANTIGRAVITY_CONVERSATION_ID, "step_index": index,
        "state": state, "step_type": step_type, **fields}}


def _agy_usage(input_t, output_t, thinking_t, cache_read):
    return {"input_tokens": input_t, "output_tokens": output_t, "thinking_tokens": thinking_t,
            "cache_read_tokens": cache_read, "total_tokens": input_t + output_t}


def agy_said(text: str, index: int = 1) -> list:
    """`text` as agy streams it: in pieces, a line split across events, the
    response's step closed with its usage."""
    pieces = [text[i:i + 7] for i in range(0, len(text), 7)]
    return ([_agy_step(index, "ACTIVE", "agent_response", text_delta=p) for p in pieces]
            + [_agy_step(index, "DONE", "agent_response", text_delta="\n",
                         usage=_agy_usage(1000, 10, 5, 0))])


# TWO model calls, deliberately: a resumed conversation's closing `result`
# counts the whole conversation, so a turn's figures are the sum over its
# own calls, and a fixture with one call would pass against code that read
# the result alone.
ANTIGRAVITY_STEPS_USAGE = [_agy_usage(12000, 300, 80, 20000), _agy_usage(8658, 168, 21, 19564)]
ANTIGRAVITY_TOTALS = {"input": 20658, "output": 569, "cacheRead": 39564, "cacheCreation": 0}


def _agy_stream(result):
    return "\n".join(json.dumps(e) for e in [
        {"event": "init", "conversation_id": ANTIGRAVITY_CONVERSATION_ID,
         "init": {"model": ANTIGRAVITY_MODEL, "cwd": "/w", "tools": ["read_file", "run_command"]}},
        _agy_step(0, "DONE", "user_input"),
        _agy_step(1, "DONE", "agent_response", usage=ANTIGRAVITY_STEPS_USAGE[0]),
        _agy_step(2, "DONE", "tool", tool_name="read_file",
                  tool_info={"name": "read_file", "parameters": {"Path": "/w/AGENTS.md"}, "output": "2 lines"}),
        _agy_step(3, "ACTIVE", "agent_response", text_delta="do"),
        _agy_step(3, "DONE", "agent_response", text_delta="ne\n", usage=ANTIGRAVITY_STEPS_USAGE[1]),
        {"event": "result", "result": result},
    ])


ANTIGRAVITY_STREAM_OK = _agy_stream({
    "conversation_id": ANTIGRAVITY_CONVERSATION_ID, "status": "SUCCESS", "response": "done\n",
    "duration_seconds": 12.6, "num_turns": 3,
    # The conversation's figures, three turns of them: not this turn's.
    "usage": {"input_tokens": 90000, "output_tokens": 2000, "thinking_tokens": 400,
              "cache_read_tokens": 150000, "total_tokens": 92000}})


def antigravity_failed(error: str) -> str:
    """agy's closing event for a turn that failed with `error`."""
    return "\n".join(json.dumps(e) for e in [
        {"event": "init", "conversation_id": ANTIGRAVITY_CONVERSATION_ID, "init": {"model": ANTIGRAVITY_MODEL}},
        {"event": "result", "result": {
            "conversation_id": ANTIGRAVITY_CONVERSATION_ID, "status": "ERROR", "response": "", "error": error,
            "duration_seconds": 0, "num_turns": 0, "finished_reason": "error",
            "usage": {"input_tokens": 0, "output_tokens": 0, "thinking_tokens": 0,
                      "cache_read_tokens": 0, "total_tokens": 0}}},
    ])


# Claude Code's closing result when the API answered 529 on every try, and
# the same with no status, only the words. `api_retry` events are what it
# writes while it retries on its own.
RESULT_OVERLOADED = {
    **RESULT_OK, "is_error": True, "terminal_reason": "api_error",
    "api_error_status": 529, "result": "API Error: Repeated 529 Overloaded errors",
}
RESULT_OVERLOADED_TEXT = {
    **RESULT_OK, "is_error": True, "terminal_reason": "api_error",
    "result": "API Error: the model is overloaded right now",
}
OVERLOAD_RETRIES = [
    {"type": "system", "subtype": "api_retry", "attempt": attempt, "error_status": 529, "error": "overloaded_error"}
    for attempt in (1, 2)
]


# What real Codex runs ended on when `codex` was not logged in on the
# machine (2026-09): the same 401 repeated as `error` events while it
# retried, a config warning as an `item.completed` error before them,
# a `turn.failed` with the last one, and exit 1.
CODEX_401_MESSAGE = (
    "unexpected status 401 Unauthorized: Missing bearer or basic authentication in header, "
    "url: https://api.openai.com/v1/responses, cf-ray: a37e466ae83c56bd-OSL, "
    "request id: req_d2183b7f06a740ca8ecefb3b36ed5fbf"
)
CODEX_STREAM_NOT_LOGGED_IN = "\n".join(
    json.dumps(e)
    for e in [
        {"type": "thread.started", "thread_id": CODEX_THREAD_ID},
        {"type": "turn.started"},
        {"type": "item.completed", "item": {"id": "item_0", "type": "error", "message":
            "Codex is ignoring 1 unrecognized configuration setting. Check for typos or deprecated settings."}},
        {"type": "error", "message": f"Reconnecting... 5/5 ({CODEX_401_MESSAGE})"},
        {"type": "error", "message": CODEX_401_MESSAGE},
        {"type": "turn.failed", "error": {"message": CODEX_401_MESSAGE}},
    ]
)


def claude_api_error(text: str, name: str, status: int | None) -> tuple[list[dict], dict]:
    """What real Claude Code runs ended on when the API call failed
    (2026-08 to 2026-10): a synthetic assistant event carrying the words
    and Claude's own name for the error, then an error result whose
    subtype still says success, with the words in `result`."""
    assistant = {"type": "assistant", "error": name, "message": {
        "model": "<synthetic>", "role": "assistant", "stop_reason": "stop_sequence",
        "content": [{"type": "text", "text": text}]}}
    result = {**RESULT_OK, "is_error": True, "terminal_reason": "api_error", "total_cost_usd": 0,
              "stop_reason": "stop_sequence", "api_error_status": status, "result": text}
    return [assistant], result


def asks_for_step(prompt, step, argument=None):
    """Whether a prompt opens by naming <step>'s instructions file, beside
    the runner, with <argument> when one is given."""
    first = prompt.splitlines()[0] if prompt else ""
    head = "Read /"
    tail = f"/lib/steps/aide-{step}/SKILL.md and follow it"
    if not first.startswith(head) or tail not in first:
        return False
    if argument is None:
        return "with this argument" not in first
    return f"with this argument: {argument}." in first
