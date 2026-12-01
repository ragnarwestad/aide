"""The terminal cleanup command runs the board's cleanup and prints what it did."""


def test_cleanup_posts_to_the_board_and_prints_each_line(machine, board):
    board.answer("POST", "/api/queue/cleanup", {
        "ok": True,
        "lines": ["Step 1 of 5: Read host processes and protect running jobs — done", "Stopped PID 42, age 7h, bun test"],
    })

    result = machine.run("cleanup")

    assert result.returncode == 0, result.stderr
    [post] = board.posts()
    assert post["path"] == "/api/queue/cleanup"
    assert result.stdout == (
        "Step 1 of 5: Read host processes and protect running jobs — done\n"
        "Stopped PID 42, age 7h, bun test\n"
    )


def test_cleanup_prints_the_boards_refusal(machine, board):
    board.answer("POST", "/api/queue/cleanup", {"ok": False, "error": "a cleanup is already running"}, status=409)

    result = machine.run("cleanup")

    assert result.returncode == 1
    assert "a cleanup is already running" in result.stderr


def test_cleanup_takes_no_arguments(machine, board):
    result = machine.run("cleanup", "demo")

    assert result.returncode == 2
    assert "cleanup takes no arguments" in result.stderr
    assert board.posts() == []
