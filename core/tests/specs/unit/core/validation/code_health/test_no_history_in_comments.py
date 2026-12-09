"""No history in a code comment: no date, and no note that the code was split
out of, moved from or ported from another file. A comment says what the code
does and why; when something happened or where code came from is git's to
keep, and the story stays in place long after the code it describes has moved
on. A date as an example value, quoted or in backticks, is not a date the
comment is about."""
import re
from pathlib import Path

import pytest

from ..repo_files import repo_files
from ..test_code_health import _is_source

DATE = re.compile(r"(?<![\w`'\"])20\d\d-[01]\d-[0-3]\d(?![\w`'\"])")
CAME_FROM = re.compile(
    r"(?i)\b(split|moved|ported|extracted|carved|lifted)( \w+)? (out of|from) `?[\w./-]+\.(ts|py|sh|css|js|mjs)\b")
HISTORY = (DATE, CAME_FROM)
FOLDERS = ("core", "dashboard", "scripts")


def _hash_comment(line):
    """The `#` comment on one line of a script, or ""."""
    text = line.strip()
    if text.startswith("#!"):
        return ""
    if text.startswith("#"):
        return text
    at = line.find(" #")
    return line[at:] if at >= 0 else ""


def _c_comments(lines):
    """The comment part of each line of a TypeScript, JavaScript or CSS file:
    `//` to the end of the line, and every line a `/* */` block covers,
    marker or not."""
    inside = False
    for line in lines:
        text, part = line, ""
        while text:
            if inside:
                end = text.find("*/")
                part += text if end < 0 else text[:end]
                text, inside = ("", True) if end < 0 else (text[end + 2:], False)
                continue
            starts = [at for at in (text.find("/*"), text.find("//")) if at >= 0]
            if not starts:
                break
            at = min(starts)
            if text.startswith("//", at):
                part += text[at:]
                break
            text, inside = text[at + 2:], True
        yield part


def history_comments(rel, text):
    """`path:line: text` for each line of `text` whose comment tells history."""
    lines = text.splitlines()
    c_like = Path(rel).suffix in (".ts", ".js", ".mjs", ".css")
    comments = _c_comments(lines) if c_like else map(_hash_comment, lines)
    return [f"{rel}:{n}: {line.strip()}" for n, (line, comment) in enumerate(zip(lines, comments), 1)
            if any(p.search(comment) for p in HISTORY)]


@pytest.mark.parametrize("rel, line, dated", [
    ("a.ts", "// Split out 2026-09-04 from the runner.", True),
    ("a.ts", "/** The clone is made once,\n *  clone it back from itself (2026-09-21). */", True),
    ("a.ts", "const at = run(); // since 2026-08-19", True),
    ("a.sh", "# Measured 2026-08-17 on an archive run.", True),
    ("a.ts", 'const at = "2026-08-18T12:00:00Z";', False),
    ("a.css", "/* The name keeps to one line,\n   reworked 2026-08-26. */", True),
    ("a.ts", "// The Created line reads `2026-08-18`.", False),
    ("a.ts", 'const url = "https://x/2026-08-18";', False),
    ("a.sh", 'echo "2026-08-18" # the folder\'s date', False),
    ("a.py", "    created = '2026-08-18'", False),
    ("a.ts", "// Split out of routes.ts by theme.", True),
    ("a.ts", "/** The job routes.\n *  Extracted from `serve.ts` (step 3). */", True),
    ("a.py", "# Moved here from conftest.py.", True),
    ("a.ts", "// Ported from projects-route.test.ts", True),
    ("a.sh", "# the paths are extracted from \"*** Add File:\" lines", False),
    ("a.ts", "// cannot tell a stamp that moved from one that did not", False),
    ("a.ts", 'const from = "split out of routes.ts";', False),
])
def test_history_counts_only_in_a_comment_and_not_as_an_example(rel, line, dated):
    assert bool(history_comments(rel, line)) is dated


def test_no_code_comment_tells_history(workspace_root):
    found = [hit
             for rel in repo_files(workspace_root, *FOLDERS) if _is_source(workspace_root, rel)
             for hit in history_comments(rel, Path(workspace_root, rel).read_text(encoding="utf-8", errors="replace"))]
    assert not found, "say what the code does and why; git keeps when and where from:\n" + "\n".join(found)
