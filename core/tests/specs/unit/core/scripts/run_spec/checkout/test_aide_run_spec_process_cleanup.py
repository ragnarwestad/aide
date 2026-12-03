"""The runner owns one cleanup contract for model and test processes."""

import re
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[8]
CHECKOUTS = ROOT / "core/scripts/lib/run-spec/checkout/checkouts.sh"
STEP_TESTS = ROOT / "core/scripts/lib/run-spec/turn/step-tests.sh"


def _function(source: str, name: str) -> str:
    match = re.search(rf"^{name}\(\) \{{[^\n]*\n.*?^\}}\n", source, re.MULTILINE | re.DOTALL)
    assert match, f"{name} is not defined"
    return match.group(0)


def _cleanup_harness(body: str) -> subprocess.CompletedProcess[str]:
    source = CHECKOUTS.read_text()
    script = "set -u\n" + _function(source, "kill_group") + _function(source, "cleanup_owned_process") + body
    return subprocess.run(["bash", "-c", script], text=True, capture_output=True, timeout=10)


def test_responsive_owned_process_is_reaped_without_waiting_through_grace_ac_2_ac_3_ac_4_ac_7_ac_8():
    result = _cleanup_harness(
        """
kill_grace_sec=30
child=""
set -m
( trap 'exit 0' TERM; while :; do sleep 0.1; done ) &
owned=$!
set +m
child=$owned
started=$(date +%s)
cleanup_owned_process "$owned" terminate
elapsed=$(( $(date +%s) - started ))
[ "$elapsed" -lt 5 ] && [ -z "$child" ] && ! kill -0 "$owned" 2>/dev/null
"""
    )
    assert result.returncode == 0, result.stderr


def test_ignoring_owned_group_is_forced_down_without_touching_unrelated_process_ac_2_ac_4_ac_7_ac_8():
    result = _cleanup_harness(
        """
kill_grace_sec=1
child=""
sleep 30 & unrelated=$!
set -m
( trap '' TERM; while :; do sleep 0.1; done ) &
owned=$!
set +m
child=$owned
cleanup_owned_process "$owned" terminate
owned_alive=no; kill -0 "$owned" 2>/dev/null && owned_alive=yes
unrelated_alive=no; kill -0 "$unrelated" 2>/dev/null && unrelated_alive=yes
kill -KILL -- "-$owned" 2>/dev/null || true
kill "$unrelated" 2>/dev/null || true
wait "$unrelated" 2>/dev/null || true
echo "owned alive: $owned_alive, unrelated alive: $unrelated_alive"
[ "$owned_alive" = no ] && [ "$unrelated_alive" = yes ]
"""
    )
    assert result.returncode == 0, result.stderr


def test_reaping_a_finished_model_turn_stops_descendants_before_bookkeeping_is_cleared_ac_4_ac_7():
    result = _cleanup_harness(
        """
kill_grace_sec=1
child=""
descendant_file=$(mktemp)
set -m
( sleep 30 & echo $! > "$descendant_file" ) &
owned=$!
set +m
child=$owned
cleanup_owned_process "$owned" reap
descendant=$(cat "$descendant_file")
! kill -0 "$descendant" 2>/dev/null && [ -z "$child" ]
"""
    )
    assert result.returncode == 0, result.stderr


def test_only_the_runner_handles_cancellation_and_saves_its_work():
    script = _function(CHECKOUTS.read_text(), "on_signal") + """
child=""
roots=(project)
work_roots=(worktree)
take_signal_lock() { echo "lock $1"; }
stop_suffix() { :; }
abort_unfinished_merges() { :; }
commit_and_push_roots() { echo "save" >&3; }
aide_part_close() { :; }
preserve_step_test_log() { :; }
spec_label=example
exec 3>&1

# Model a signal handler entered by a fork during group cancellation.
( on_signal )
[ "$?" -eq 143 ] || exit 1

trap on_signal TERM
kill -TERM "$$"
"""
    result = subprocess.run(["bash", "-c", script], text=True, capture_output=True, timeout=10)

    assert result.returncode == 143, result.stderr
    assert result.stdout.splitlines() == ["lock project", "save"]


def _step_tests_harness(tmp_path: Path, body: str) -> subprocess.CompletedProcess[str]:
    """The runner's own cleanup and test-log functions, with the stream
    file a step writes beside its worktree."""
    checkouts, tests = CHECKOUTS.read_text(), STEP_TESTS.read_text()
    script = "set -u\n" + "".join(
        _function(source, name) for source, name in (
            (checkouts, "kill_group"), (checkouts, "cleanup_owned_process"), (checkouts, "on_signal"),
            (tests, "preserve_step_test_log"), (tests, "run_red_files_again"),
        )
    ) + f"""
kill_grace_sec=1
child=""
step_test_active_log=""
work_dir="{tmp_path}/work"
project_wt="{tmp_path}"
stream_file="{tmp_path}/step.stream.jsonl"
mkdir -p "$work_dir"
stage() {{ :; }}
""" + body
    return subprocess.run(["bash", "-c", script], text=True, capture_output=True, timeout=20)


def test_a_red_file_run_again_and_stopped_at_its_limit_counts_as_failed_ac_5_ac_6(tmp_path):
    """The file's command exits 0 when it is stopped, so only the runner's
    own knowledge that it stopped it keeps the run from passing."""
    result = _step_tests_harness(tmp_path, """
test_run_limit_sec=1
step_tests_resolved='{"filesCommand":"sh -c \\"echo said-before-the-limit; trap \\\\\\"exit 0\\\\\\" TERM; while :; do sleep 0.1; done\\" x"}'
failing_tests_files() { echo slow.test.ts; }
test_results() { echo '{}'; }
run_red_files_again '[]' "$work_dir/again.json"
cat "$work_dir/again.json"
""")
    assert result.returncode == 0, result.stderr
    assert '"passed": false' in result.stdout, result.stdout
    assert "said-before-the-limit" in (tmp_path / "step.tests.log").read_text()


def test_cancel_keeps_the_running_tests_output_before_the_workdir_goes_ac_5(tmp_path):
    result = _step_tests_harness(tmp_path, """
roots=()
work_roots=()
aide_part_close() { :; }
printf 'what the tests said\\n' > "$work_dir/step-test-run.log"
step_test_active_log="$work_dir/step-test-run.log"
on_signal
""")
    assert result.returncode == 143, result.stderr
    assert (tmp_path / "step.tests.log").read_text() == "what the tests said\n"
