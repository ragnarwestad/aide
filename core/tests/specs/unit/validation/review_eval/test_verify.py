"""scripts/review_eval/__main__.py: the verify command's cases and its report."""
import argparse
import contextlib

FINDINGS = [
    {"id": "a1", "spec": "a", "verdict": "real", "text": "first"},
    {"id": "a2", "spec": "a", "verdict": "false", "text": "second"},
    {"id": "b1", "spec": "b", "verdict": "real", "text": "third"},
]
ARGS = argparse.Namespace(tool="codex", model="m")


def _verify(review_eval, monkeypatch, tmp_path, spec, reply):
    @contextlib.contextmanager
    def case(args, case, scratch):
        yield argparse.Namespace(spec=case["spec"], description=tmp_path / "d.md", fork="f", tree=tmp_path, out=tmp_path)

    monkeypatch.setattr(review_eval, "Case", case)
    monkeypatch.setattr(review_eval, "prompt", lambda *a: "prompt")
    monkeypatch.setattr(review_eval, "turn", lambda *a: reply)
    return review_eval.verify_one(ARGS, {"spec": spec}, FINDINGS, str(tmp_path))


def test_an_empty_or_timed_out_reply_is_not_measured_and_counts_in_no_total(review_eval, monkeypatch, tmp_path):
    results = [_verify(review_eval, monkeypatch, tmp_path, "a", "keep 1\ndrop 2. no"),
               _verify(review_eval, monkeypatch, tmp_path, "b", "")]

    head, lines = review_eval.report_verify(ARGS, FINDINGS, results)

    assert results[1] == ("b", None)
    assert "kept 1 of 1 real" in head and "dropped 1 of 1 false" in head
    assert any(line.startswith("- b:") and "not measured" in line for line in lines)


def test_a_partial_reply_is_measured_with_the_runners_default_for_the_defect_it_skips(review_eval, monkeypatch, tmp_path):
    spec, decided = _verify(review_eval, monkeypatch, tmp_path, "a", "drop 2. handled")

    head, _ = review_eval.report_verify(ARGS, FINDINGS, [(spec, decided)])

    assert decided["a1"][0] == "keep" and decided["a2"] == ("drop", "handled")
    assert "kept 1 of 1 real" in head
