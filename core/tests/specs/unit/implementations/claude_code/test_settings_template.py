"""Tests for core/implementations/claude-code/settings.json, the template a
person copies hooks and permissions from by hand.

Claude Code reads a prompt hook's answer as `{"ok": true}` or
`{"ok": false, "reason": "..."}`, and shows the hook's prompt to the main
session in front of the reason. A prompt asking for another format either
goes unread or teaches the main session to answer with that JSON itself.
"""
import json


def prompt_hooks(settings):
    for entries in settings.get("hooks", {}).values():
        for entry in entries:
            for hook in entry.get("hooks", []):
                if hook.get("type") == "prompt":
                    yield hook["prompt"]


def test_every_prompt_hook_asks_for_the_ok_answer(workspace_root):
    template = workspace_root / "core" / "implementations" / "claude-code" / "settings.json"
    prompts = list(prompt_hooks(json.loads(template.read_text())))

    assert prompts, "the template has no prompt hook to check"
    for prompt in prompts:
        assert '{"ok": false' in prompt
        assert '"decision"' not in prompt
