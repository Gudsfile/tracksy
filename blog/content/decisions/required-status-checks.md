---
date: 2026-12-16
status: accepted
title: "Required Status Checks Behind a Single CI Gate"
---

## Context and Problem Statement

Pull requests are checked by several workflows: the app build (audit, format, lint, tests, build), the E2E tests, the E2E format check and the synthetic datasets audit. None of them is a required status check, so a pull request can be merged while one of them fails. The blog has no pull request check at all, so a broken Hugo build is only found after merging, by the deployment.

These workflows only run when a pull request touches their paths (`paths:` filters). GitHub waits for every required check, and a workflow that is filtered out never reports its check, so making these checks required as they are would block every pull request that does not touch the matching paths.

How can every relevant check be required without blocking the pull requests it does not apply to?

## Considered Options

### Option 1: One required check per workflow, without path filters

Drop the `paths:` filters and require each workflow's check.

**Pros:**

- Simple, one check per concern in the ruleset

**Cons:**

- Every workflow runs on every pull request, including the full app build for a typo in the blog
- Every new check needs a ruleset change

### Option 2: Path filters at the job level in each workflow

Keep one workflow per concern, run it on every pull request, and skip its job when the paths do not match. A job skipped by its `if:` reports as successful.

**Pros:**

- No wasted runs, each workflow stays independent

**Cons:**

- Every workflow repeats its own change detection
- Every check still has to be added to the ruleset, and a check whose name changes or whose workflow stops running leaves pull requests blocked

### Option 3: `moon ci`

Run `moon ci` in one job. Moon compares the branch with `main` and runs only the affected tasks.

**Pros:**

- Change detection comes from the Moon project graph instead of hand-written patterns
- One job, one required check

**Cons:**

- The workflows do more than run Moon tasks (Playwright browsers, a preview deployment, dataset hash checks), and these steps do not fit in one `moon ci` run
- Moon's notion of affected depends on task inputs, which do not always match what the CI checks today (for example `.moon/toolchains.yml`)
- All checks share one job and one log, so a failure is harder to read

### Option 4: A single `CI gate` job in one CI workflow

A `ci.yml` workflow runs on every pull request. A `changes` job lists the changed files with `gh` and the pull request files API, and exposes one output per area. Each check is a job conditioned on its output, and the existing workflows are called as reusable workflows (`workflow_call`). A final `CI gate` job runs with `if: always()` and fails only when a job it needs failed or was cancelled. `CI gate` is the only required check.

**Pros:**

- One required check, and adding a check later does not touch the ruleset
- Checks that do not apply are skipped, and a pull request that touches none of them passes in seconds
- The existing workflows keep their steps, they only change trigger
- No new third-party action

**Cons:**

- The path patterns are written by hand in a shell script, and must be kept in sync with what each check needs
- One more indirection: a check's result is read through the gate

## Decision Outcome

{{< alert icon="check" >}}
Chosen option: **Option 4 — a single `CI gate` job**, because it keeps one required check without running every check on every pull request, like `moon ci`, while keeping each check as its own job, with its own steps and logs, and reusing the existing workflows as they are.
{{< /alert >}}

### Consequences

* Good, because a pull request can no longer be merged with a failing check run by the gate
* Good, because a new check is added in `ci.yml` only (a pattern in `changes`, a job, an entry in the gate's `needs`), as documented in `AGENTS.md`
* Bad, because the patterns in `changes` duplicate knowledge Moon already has about project inputs
* Bad, because a check made required on its own, outside the gate, would block the pull requests it is skipped on; only `CI gate` may be required

## More Information

- [About protected branches: required status checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-status-checks-before-merging)
- [Reusing workflows](https://docs.github.com/en/actions/sharing-automations/reusing-workflows)
