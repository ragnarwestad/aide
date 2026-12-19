"""scripts/review_eval/replies.py: reading a review's and a verification's answers, and scoring them."""
import subprocess
from pathlib import Path

import replies

SCRIPTS = Path(__file__).resolve().parents[6] / "core" / "scripts"


def _runner_reads(function, *args):
    script = f'source "{SCRIPTS}/lib/run-spec/turn/review-prompts.sh"; {function} "$@"'
    return subprocess.run(["bash", "-c", script, "bash", *args], capture_output=True, text=True, check=True).stdout


def test_the_defects_are_the_numbered_lines_after_the_last_review_line_and_a_wrapped_one_is_joined():
    text = "I looked.\nreview: 1 defect(s) found\n1. an old one\n\nreview: 2 defect(s) found\n1. the first\n   goes on\n2. the second\n"

    assert replies.review_defects(text) == ["the first goes on", "the second"]


def test_no_defects_is_an_empty_list_and_a_reply_without_the_line_is_none():
    assert replies.review_defects("All good.\nreview: no defects found\n") == []
    assert replies.review_defects("1. something is wrong\n") is None


def test_a_defect_the_verification_gives_no_line_for_is_kept():
    text = "Checked.\nkeep 1\ndrop 2. the guard is at x.ts:10\nkeep 9\n"

    assert replies.decisions(text, 3) == {1: ("keep", ""), 2: ("drop", "the guard is at x.ts:10"), 3: ("keep", "no line for it")}


def test_a_verification_scores_real_kept_false_dropped_and_unclear_kept():
    findings = [{"id": "a", "verdict": "real"}, {"id": "b", "verdict": "real"},
                {"id": "c", "verdict": "false"}, {"id": "d", "verdict": "unclear"}]
    decided = {"a": ("keep", ""), "b": ("drop", ""), "c": ("drop", ""), "d": ("keep", "")}

    score = replies.verify_score(findings, decided)

    assert (score["real kept"], score["real"], score["false dropped"], score["unclear kept"]) == (1, 2, 1, 1)


def test_the_judges_match_to_an_id_it_was_not_given_counts_as_new():
    answer = 'Here: {"1": "known-a", "2": "made-up", "3": "new"}'

    assert replies.matches(answer, 3, {"known-a"}) == {1: "known-a", 2: "new", 3: "new"}


def test_a_review_run_counts_each_labelled_finding_it_matched_once():
    labelled = [{"id": "r", "verdict": "real"}, {"id": "r2", "verdict": "real"}, {"id": "f", "verdict": "false"}]

    score = replies.review_score(labelled, ["r", "r", "f", "new"])

    assert score == {"real": 2, "real found": 1, "false reported": 1, "unclear reported": 0, "new": 1}


def test_the_evaluation_reads_a_reply_as_the_runner_does_ac_1():
    review = ("Review: 1 defect(s) found\n1. an old one\n\nREVIEW: 3 defect(s) found\n"
              "1. the first  \n   goes on\n2. the second\n3. the third\n")
    verify = "drop 1. the guard is there\nKEEP 1\nkeep 2\nDrop 2. handled at y.ts:4\ndrop 3x\n"

    part = _runner_reads("review_reply_part", review).splitlines()
    runner_findings = [line.split("\t", 1) for line in _runner_reads("review_reply_findings", "\n".join(part[1:])).splitlines()]
    runner_decided = {int(n): tuple(_runner_reads("verify_reply_decision", verify, n).rstrip("\n").split("\t", 1))
                      for n, _ in runner_findings}

    assert replies.review_defects(review) == [text for _, text in runner_findings]
    assert replies.decisions(verify, 3) == runner_decided
    assert runner_decided == {1: ("keep", ""), 2: ("drop", "handled at y.ts:4"), 3: ("drop", "x")}


def test_a_reply_with_no_keep_or_drop_line_for_any_defect_is_not_measured():
    for reply in ("", None, "  \n", "Error: rate limit exceeded", "keep 9\n"):
        assert replies.measured_decisions(reply, 2) is None, reply


def test_a_partial_reply_is_measured_and_a_defect_without_a_line_is_kept():
    assert replies.measured_decisions("drop 2. handled at y.ts:4\n", 2) == {
        1: replies.NO_LINE, 2: ("drop", "handled at y.ts:4")}
