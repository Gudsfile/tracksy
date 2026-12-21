---
name: release
description: >
  Drafts a Tracksy milestone release on GitHub from the pull requests merged since the last release.
  Use when asked to prepare a release, draft release notes, or cut a milestone.
---

# Release

A release is a named milestone: a human picks the moment and the nickname (V-Patate, V-Frite, V-Aligot…), you prepare a **draft** for them to edit and publish. The reasons are in `blog/content/decisions/release-milestones.md`.

Run every command from the repository root. `gh` resolves the repository from the `origin` remote.

## 1. Bounds and next tag

The release covers the pull requests merged after the previous release's commit, up to main's current commit, which the release is pinned to.

```bash
gh release list --exclude-drafts --limit 1 --json tagName --jq '.[0].tagName'
gh api "repos/{owner}/{repo}/commits/main" --jq .sha
```

The second command gives `SHA`, the commit the release will tag. For the previous tag and for `SHA`, read the merge time of the pull request that produced the commit:

```bash
gh api "repos/{owner}/{repo}/commits/<previous-tag-or-SHA>/pulls" --jq '.[0].merged_at'
```

This gives `SINCE` (previous tag) and `UNTIL` (`SHA`). Use the pull request's merge time rather than the commit date: a merged commit can be dated a few seconds before its pull request's `mergedAt`, which would leave that pull request out. When the command prints nothing (a commit pushed without a pull request), use the commit date instead: `gh api "repos/{owner}/{repo}/commits/<ref>" --jq .commit.committer.date`.

The next tag is CalVer: `vYYYY.MM` for the current month, zero-padded (`v2027.01` for January) so that tags sort correctly, or `vYYYY.MM.N` with the next free `N` (starting at 1) when this month already has a release. List this month's tags, drafts included:

```bash
gh release list --limit 100 --json tagName,isDraft --jq '.[] | select(.tagName | startswith("vYYYY.MM"))'
```

When a draft for this month already exists, stop and ask the human whether to update it or create another.

Done when you have the previous tag, `SINCE`, `SHA`, `UNTIL` and the next tag.

## 2. Merged pull requests

```bash
gh pr list --state merged --search "merged:SINCE..UNTIL -author:app/dependabot" --limit 1000 \
  --json number,title,author,mergedAt
```

The range is inclusive: drop the pull requests whose `mergedAt` equals `SINCE`, they belong to the previous release.

The search returns at most 1000 results, whatever `--limit` says. When exactly 1000 come back, split the range (`merged:SINCE..D`, then `merged:D..UNTIL`) and merge the results without duplicates.

A revert cancels a change that GitHub names in its body, `Reverts <owner>/<repo>#123`. Read the body of each revert (titles from `revert` or `Revert "…"`): `gh pr view <number> --json body --jq .body`. When the reverted pull request is also in this release, drop both: together they change nothing. Keep a revert of a pull request from an earlier release, because the revert itself is this release's change.

## 3. Group by Conventional Commits prefix

Read the type from the title, `type(scope)!: description`. One line per pull request, the title as written:

```
* type(scope): description (#123) by @author
```

For a bot author (`is_bot: true`, login `app/<name>`), write `@<name>[bot]`.

Sections, in this order, empty ones omitted:

| Section | Titles |
|---------|--------|
| 💥 Breaking changes | `!` before the colon, whatever the type |
| ✨ Features | `feat` |
| 🐛 Bug fixes | `fix` |
| ⚡ Performance | `perf` |
| 🚜 Refactoring | `refactor` |
| 📚 Documentation | `docs` |
| 🧪 Tests | `test` |
| 🎨 Style | `style` |
| ⚙️ Maintenance | `ci`, `build`, `chore` |
| ◀️ Reverts | `revert`, and GitHub's `Revert "…"` titles |
| 📦 Other | any other title |

Done when every pull request from step 2 sits in exactly one section.

## 4. New contributors

For each human author of step 2, check whether they had a pull request merged before `SINCE`:

```bash
gh pr list --state merged --author <login> --search "merged:<SINCE" --limit 1 --json number --jq length
```

Authors with `0` are new contributors. List each with their first pull request in this release:

```
* @author made their first contribution in #123
```

## 5. Main objectives

Read the pull requests of step 3 and propose 3 to 5 themes, each a short bullet with sub-bullets, in the tone of past releases (`gh release view v0.3.0`). Write about what users and contributors gained, not about files. The human rewrites this section.

## 6. Create the draft

Write the notes to a temporary file (`mktemp`), in this order:

```markdown
## Main objectives

<themes from step 5>

## What's changed

<sections from step 3>

## New contributors

<list from step 4, section omitted when empty>

**Full changelog**: https://github.com/<owner>/<repo>/compare/<previous-tag>...<next-tag>
```

```bash
gh release create <next-tag> --draft --target <SHA> --title "<next-tag> — NICKNAME TO CHOOSE" --notes-file <file>
```

The title stays a placeholder: the nickname is the human's choice. The release stays a draft, and GitHub creates the tag on `SHA` only when the human publishes it. When main has moved before publishing and the new pull requests belong in this release, regenerate the draft from step 1 rather than changing its target: the notes would otherwise miss them. Give the human the draft's URL and the counts per section.

## 7. Blog post outline

Offer an outline for a blog post on the milestone: a headline idea, 3 to 5 sections following the themes of step 5, and the key pull requests to mention in each. Give it in your reply; the human decides whether to write the post.
