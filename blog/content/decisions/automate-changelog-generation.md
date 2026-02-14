---
date: 2026-02-12
draft: true
title: Automate Changelog Generation
---
<!-- title: short title, representative of solved problem and found solution -->
<!-- ADR are markdown files deployed on Tracksy's blog  we need to enrich them with metadata -->
<!-- This is a copy-paste from https://github.com/adr/madr/blob/develop/template/adr-template-minimal.md -->

## Context and Problem Statement

Tracksy follows [Conventional Commits](https://www.conventionalcommits.org/) for all commit messages, which provides structured commit history that can be automatically parsed. Currently, there is no automated way to generate changelogs from this commit history, requiring manual documentation of changes for releases. How can we leverage our existing commit conventions to automatically generate human-readable changelogs?

## Considered Options

* **conventional-changelog-cli** - Node.js-based tool that generates CHANGELOG.md from Conventional Commits
* **git-cliff** - Rust-based changelog generator with rich templating and monorepo support
* **changesets** - Manual changelog entry system where developers write changelog snippets with each PR
* **semantic-release** - Full automation including versioning, changelogs, and GitHub releases

## Decision Outcome

Chosen option: **conventional-changelog-cli**, because it:
- Works seamlessly with our existing Conventional Commits setup
- Integrates easily with Moon task system as a Node.js tool
- Provides good balance between automation and simplicity
- Allows manual refinement of generated changelogs when needed
- Has widespread adoption and stable maintenance
- Supports monorepo workflows with `lerna-changelog` if needed in the future

### Implementation Approach

1. Add `conventional-changelog-cli` as a dev dependency to the root workspace
2. Create a Moon task (`:changelog`) to generate/update CHANGELOG.md
3. Generate changelog manually before releases or when desired
4. Option to integrate into CI/CD pipeline for automated updates on main branch merges

### Scope Decision

Start with a **single monorepo-level changelog** at the root. While Tracksy has three components (app, blog, synthetic-datasets), they are released together and share a unified version. If independent versioning becomes necessary, we can migrate to per-package changelogs or switch to `changesets`.

### Consequences

* Good, because it automates changelog generation from existing commit history without additional manual work
* Good, because developers don't need to change their workflow - Conventional Commits are already enforced
* Good, because it integrates cleanly with Moon's task system
* Good, because generated changelogs can be reviewed and edited before publishing
* Bad, because the quality of the changelog depends on commit message quality
* Bad, because it requires a manual step (running the task) rather than being fully automatic
* Neutral, because we may need to migrate to a different tool if we move to independent package versioning
