"""No date in a code comment. A comment says what the code does and why; when
something happened, changed or was asked for is git's to keep, and a dated
story stays in place long after the code it describes has moved on. A date
as an example value, quoted or in backticks, is not a date the comment is
about."""
import re
from pathlib import Path

import pytest

from ..repo_files import repo_files
from ..test_code_health import _is_source

DATE = re.compile(r"(?<![\w`'\"])20\d\d-[01]\d-[0-3]\d(?![\w`'\"])")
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


def dated_comments(rel, text):
    """`path:line: text` for each line of `text` whose comment names a date."""
    lines = text.splitlines()
    c_like = Path(rel).suffix in (".ts", ".js", ".mjs", ".css")
    comments = _c_comments(lines) if c_like else map(_hash_comment, lines)
    return [f"{rel}:{n}: {line.strip()}" for n, (line, comment) in enumerate(zip(lines, comments), 1)
            if DATE.search(comment)]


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
])
def test_a_date_counts_only_in_a_comment_and_not_as_an_example(rel, line, dated):
    assert bool(dated_comments(rel, line)) is dated


def test_no_code_comment_names_a_date(workspace_root):
    found = [hit
             for rel in repo_files(workspace_root, *FOLDERS) if _is_source(workspace_root, rel)
             for hit in dated_comments(rel, Path(workspace_root, rel).read_text(encoding="utf-8", errors="replace"))]
    assert not found, "say what the code does and why; git keeps when:\n" + "\n".join(found)
