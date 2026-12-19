# TDD phases: Detailed workflow

Every check below runs with the project's own test, type check, lint and
build commands (see "Project commands" in the tools-and-scripts rules).

## Phase 1: RED — Write failing tests

1. Read "Task 0" (the tests the plan asks for) and the `### Where the tests sit` subsection from 3-solution.md. A short analysis (`- **Analysis:** short` in 2-analysis.md) has no Task 0: the tests are one per `AC-n` of 1-description.md, at the places the subsection names
2. Identify all tests to be written — one per acceptance criterion the places list gives a place
3. Create the test files at those places (follow the testing rules and the frontend coding standard); a test needed in a file the list does not name is recorded in the Notes cell of its task's Phase 1 RED row
4. Run the new test files with the project's command for named test files
5. Verify that the tests FAIL (expected!)
6. Report the result and continue to GREEN

Show:
- Number of tests written
- All fail as expected

## Phase 2: GREEN — Implement until tests pass

For each step in 3-solution.md (a short analysis has no plan: the change 1-description.md asks for, in the files `### Files to change` names, is the one step):

1. Read the step
2. Implement the code (follow the coding standard)
3. Run the test files that cover the step
4. Verify that the relevant tests PASS
5. Repeat for all steps

When all steps are implemented:
6. Report the result and continue to VERIFY

Show:
- Number of steps implemented
- All tests pass

## Phase 3: VERIFY — Covering tests, types, lint and build

This is `4-status.md`'s `## Phase 4: VERIFY`. The whole test suite is the
runner's: it runs the project's test command once on what this step
delivers, so never run it here.

1. The test files that cover the change, each file once
2. The type check, where the project has one (no type errors)
3. The linter (no lint errors)
4. The build (the build succeeds)

After all checks:
1. Update `specs/XX-slug/4-status.md` by writing the result with
   `aide-write-spec --file 4-status.md` (never Write/Edit)
2. Show a summary

## Expected output per phase

### After RED:

```text
PHASE 1: RED PHASE — DONE

Test files created:
- src/__tests__/UserProfile.test.tsx (3 test cases)
- src/__tests__/UserForm.test.tsx (2 test cases)

Status: 5/5 tests fail (expected in the RED phase)

Continuing to GREEN.
```

### After GREEN:

```text
PHASE 2: GREEN PHASE — DONE

Implementation completed:
- Step 1: Added validation in UserProfile.tsx:45
- Step 2: Added field in UserForm.tsx:120

Status: 7/7 tests pass

Continuing to VERIFY.
```

### After VERIFY:

```text
PHASE 3: VERIFY PHASE — DONE

Covering tests: 12 passed (src/__tests__/UserProfile.test.tsx, src/__tests__/UserForm.test.tsx)
Type check: No errors
Lint: No errors
Build: Success

The runner runs the full test suite next.
```
