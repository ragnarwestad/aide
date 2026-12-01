Clean up the test processes and test folders left behind on this machine,
and report what was done. Nobody is watching. Change no file in the
repository, and stop no process yourself: the command below decides what
is stopped and removed.

## Step 1 of 2: Run the cleanup

Write `{"ok": false, "error": "the cleanup has not run"}` to
`$AIDE_SCHEDULE_OUTPUT_DIR/job-result.json` first.

Then run `aide cleanup` once, with a 15-minute timeout. It asks the board
to stop the processes on the test-server ports that no test server owns,
and the test processes and test temp folders older than six hours that
nothing running uses, and prints one line per step and one line per
process stopped or folder removed. Do not run it a second time, and do not
run any other command that stops a process or removes a file.

## Step 2 of 2: Write the report

Write `$AIDE_SCHEDULE_OUTPUT_DIR/index.html`, plain HTML with no styling:
- a first line saying whether the cleanup ran, and how many processes it
  stopped and folders it removed;
- every line `aide cleanup` printed, in order, in a `<pre>`.

When `aide cleanup` exited 0, replace `job-result.json` with
`{"ok": true}`. When it did not, write the reason it printed into the
report and into `job-result.json` as
`{"ok": false, "error": "<the reason>"}`.
