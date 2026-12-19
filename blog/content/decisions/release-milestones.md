---
date: 2026-12-17
status: accepted
title: "Named Milestone Releases Drafted by an Agent Skill"
---

## Context and Problem Statement

Tracksy is deployed from `main` on every merge, and the deployed app is identified by its commit SHA (`PUBLIC_BUILD_VERSION`), not by a version number. Nobody installs a Tracksy package or pins a Tracksy version: the readers of a release are the contributors, the people following the project, and the maintainer looking back at what was done.

Past releases (`v0.1.0` to `v0.3.0`) were named after a dish (V-Patate, V-Frite, V-Aligot) and written by hand: a "Main objectives" section followed by GitHub's generated "What's Changed" list. Each was a lot of work, so releases became rare: since `v0.3.0`, 375 pull requests were merged, 113 of them from Dependabot. Of the other 262, 261 have a Conventional Commits title, but 52 have no area label, because labels are set by hand.

The `version` fields of `app/package.json`, `e2e/package.json` and `synthetic-datasets/pyproject.toml` still say `0.3.0`, and no code reads them.

How can milestones be published and narrated regularly, without the manual work that made them rare and without maintaining version numbers nobody consumes?

## Considered Options

### Option 1: conventional-changelog-cli, git-cliff, changesets or semantic-release

Generate a `CHANGELOG.md` and the next version number from the commits (conventional-changelog-cli, git-cliff, semantic-release) or from changelog entries written in each pull request (changesets), bump the `version` fields, and tag a release, either by hand or in CI on every push to `main`.

**Pros:**

- The list of changes is generated from the Conventional Commits history, which is already enforced
- Can run in CI without anyone thinking about it

**Cons:**

- Automates a version number and a changelog file that nobody consumes
- Assumes a release per merge or per version bump, while a milestone is a human call made after a burst of activity
- A CI job committing to `main` needs write permissions and has to skip its own commits
- Adds a tool, a configuration and, for changesets, a step in every pull request
- Does not write the narrative, the part of past releases that took the most time

### Option 2: GitHub's generated release notes

Configure `.github/release.yml` and let GitHub generate the notes when the release is created.

**Pros:**

- Native, no tool to install
- Lists new contributors

**Cons:**

- Groups pull requests by label only, and labels are missing on a fifth of them
- Does not write the narrative either

### Option 3: An agent skill driving `gh`

A skill in the repository, `.agents/skills/release/` (linked from `.claude/skills/` for Claude Code), tells an AI agent how to draft a release on demand: find the last release tag, list the pull requests merged since with `gh`, group them by the Conventional Commits prefix of their title, list new contributors, and propose themes for the "Main objectives" section. The agent creates the release as a draft; a human names it, edits it and publishes it.

**Pros:**

- Groups by pull request title, which is reliable, instead of labels
- Drafts the narrative, not only the list
- No tool, dependency, configuration or CI job to maintain: only `gh`, which maintainers already use
- Runs only when a maintainer decides a milestone is worth publishing

**Cons:**

- Needs an AI agent that reads skills; without one, the steps in the skill can still be followed by hand
- The output varies between runs and must be reviewed before publishing

## Decision Outcome

{{< alert icon="check" >}}
Chosen option: **Option 3 — an agent skill driving `gh`**, because releases are written for people, not for tools, and the hard part is the narrative, which only this option helps with.
{{< /alert >}}

Releases are named milestones, published usually at the end of a burst of activity, with no obligation. The GitHub Release holds the narrative; a blog post is added when the milestone deserves it. The nickname, chosen by a human and never by the agent, becomes the release title. This changes the format of past releases, whose title was the tag and whose nickname was the first line of the notes.

Tags follow CalVer, `vYYYY.MM` with a zero-padded month (`v2027.01` for January) so that tags sort correctly, then `vYYYY.MM.1`, `vYYYY.MM.2`… for further releases in the same month. Nothing consumes a semantic version, so a major or minor number would carry no meaning, while a date tells when the milestone happened. The next release, V-Purée, is `v2026.12` and covers everything since `v0.3.0`.

The release notes list one line per merged pull request, `type(scope): title (#123) by @author`, grouped by the Conventional Commits prefix of the title, without Dependabot's pull requests, and with first-time contributors highlighted.

There is no `CHANGELOG.md` and no CI automation. The `version` fields are neutralised: removed from `app/package.json` and `e2e/package.json`, which are marked `"private": true`, and set to `0.0.0` in `synthetic-datasets/pyproject.toml`, where the field is required. `SECURITY.md` no longer quotes version numbers, in a separate change.

### Consequences

* Good, because publishing a milestone takes a review of a draft instead of writing notes from scratch
* Good, because there are no version numbers left to keep in sync
* Good, because the grouping relies on pull request titles, which are already checked by review
* Bad, because the history of changes lives in GitHub Releases, not in a file in the repository
* Bad, because a release depends on a maintainer deciding to cut one; nothing reminds them

## More Information

- [Calendar Versioning](https://calver.org/)
- [Automatically generated release notes](https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes)
- [`gh release create`](https://cli.github.com/manual/gh_release_create)
