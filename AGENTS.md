# AGENTS.md

## Project Overview

Tracksy: privacy-first music streaming data viz tool. Monorepo via [Moon](https://moonrepo.dev/).

| Component | Stack | Guide |
|-----------|-------|-------|
| `app/` | Astro, React, TypeScript, TailwindCSS, DuckDB WASM, Vitest | [app/AGENTS.md](app/AGENTS.md) |
| `synthetic-datasets/` | Python, Faker, NumPy, openpyxl, Pydantic, pytest, Ruff, ty | [synthetic-datasets/AGENTS.md](synthetic-datasets/AGENTS.md) |
| `blog/` | Gohugo | [blog/AGENTS.md](blog/AGENTS.md) |
| `e2e/` | Playwright | [e2e/AGENTS.md](e2e/AGENTS.md) |

**Privacy:** All processing client-side in browser. No server-side storage, no external API calls with user data.

## Setup

```bash
moon setup  # Downloads Node.js, Python, and dependencies
```

## Common Commands

- `moon run :test` — run all tests across monorepo
- `moon run app:dev` — start web app dev server
- `moon run blog:dev` — start blog dev server

## Commit Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat(scope): description` — new feature
- `fix(scope): description` — bug fix
- `docs: description` — documentation changes
- `style: description` — code formatting (no logic change)
- `refactor: description` — code restructuring
- `test: description` — test additions/corrections
- `chore: description` — build/tooling changes

All tests and quality checks must pass before committing.

See sub-project AGENTS.md for format/lint/test/typecheck commands.

## PR Instructions

1. Feature branch from `main`: `git checkout -b feat/your-feature-name`
2. Focused, atomic commits per conventions above
3. Before submitting, rebase on latest main:
   ```bash
   git fetch origin && git rebase origin/main
   ```
4. Quality checks: see sub-project AGENTS.md for format/lint/test/typecheck commands
5. All tests must pass before merging
6. Use **rebase and merge** strategy (enforced)

PRs use the template at [`.github/pull_request_template.md`](.github/pull_request_template.md). Fill all sections. Issues and PRs use labels defined in [`.github/labels.yml`](.github/labels.yml) — apply the relevant ones.

To draft a release, follow [`.agents/skills/release/SKILL.md`](.agents/skills/release/SKILL.md).

## CI/CD

Workflows in `.github/workflows/`. Steps shared by a PR check and a live deployment are local composite actions in `.github/actions/` (`build-app`, `build-blog`): change them there, not in the workflows. Every job that runs moon starts with `setup-moon`, which installs moon and sets up the toolchains.

PRs are checked by `ci.yml`, which runs on every PR. Its `changes` job detects the touched areas, the jobs that do not apply are skipped, and the `CI gate` job fails if any other job failed or was cancelled. `CI gate` is the only required check. E2E tests run in the gate against the app built and served in the runner. The preview deployment (`app-deploy-preview.yml`) runs outside the gate and is skipped for fork PRs.

To add a PR check:

1. Add a pattern for its paths, including its workflow and the local actions it uses (except `setup-moon`, whose changes run every check), in the `changes` job, exposed as a job output
2. Add a job conditioned on it with `if: needs.changes.outputs.<name> == 'true'` (reusable workflows use `on: workflow_call`)
3. If the job runs `moon run`, set `MOON_BASE: HEAD` in its `env`: Moon otherwise compares against the PR base branch, which the shallow checkout lacks, and git fails
4. Add the job to the `needs` of `gate`

Never make a conditional or path-filtered check required: on PRs where it does not run, its check is never reported and the PR stays blocked.

## Security

- No server-side data storage — all processing client-side
- No external API calls with user data
- Review `SECURITY.md` for vulnerability reporting
- `moon run app:audit` — check dependency vulnerabilities

## Additional Resources

- [Contributing Guide](CONTRIBUTING.md)
- [Moon Documentation](https://moonrepo.dev/docs)
