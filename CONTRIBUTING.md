# Contributing to Tracksy

Thank you for your interest in contributing to Tracksy!

> [!NOTE]
> If you have contributed to this project, you are welcome to add yourself to the contributors list using the [bot](https://allcontributors.org).
>
> Sometimes contributions may be missed or made in the past before the list was updated. If you believe you should be listed, feel free to add yourself or open an issue/PR to request being added.
> We aim to recognize everyone’s work, but we also understand that some people may prefer not to appear in the list. If you would like to be added (or removed), just let us know.

## Getting Started

Before you start contributing, please take a moment to read through this guide to understand our development workflow and conventions.

## Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for our commit messages. This convention helps us maintain a clear and consistent project history and could enable automated changelog generation.

### Format

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

- **feat**: A new feature for the user
- **fix**: A bug fix
- **docs**: Documentation only changes
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **perf**: A code change that improves performance
- **test**: Adding missing tests or correcting existing tests
- **chore**: Changes to the build process or auxiliary tools and libraries

### Examples

```
feat(charts): add new streaming trends visualization

fix(auth): resolve Spotify authentication timeout issue

docs: update installation instructions in README

chore(deps): update dependencies to latest versions
```

## Merge Strategy

We use **rebase and merge** as our preferred merge strategy. This approach helps maintain a clean, linear project history.

### Workflow

1. **Create a Feature Branch**: Always work on a separate branch from `main`

   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Make Your Changes**: Implement your feature or fix with clear, focused commits

3. **Rebase Before Submitting**: Before creating a pull request, rebase your branch onto the latest `main`

   ```bash
   git fetch origin
   git rebase origin/main
   ```

4. **Submit Pull Request**: Create a PR with a clear description of your changes. The `CI gate` check must pass before merging: it runs the checks that apply to the files your PR touches

5. **Address Feedback**: Make any requested changes and force-push if needed

   ```bash
   git push --force-with-lease origin feat/your-feature-name
   ```

6. **Merge**: Once approved, we'll use "Rebase and merge" to integrate your changes

### Important Notes

- Keep your commits focused and atomic
- Squash related commits if they represent a single logical change

## Testing Best Practices

We strive to maintain high-quality tests that are robust and easy to maintain.

### Mocks and Spies

- **Avoid `vi.mock()`**: We have configured ESLint to restrict the usage of `vi.mock()`. This global mocking strategy can lead to tests that are hard to understand and debug, and often breaks type safety.
- **Prefer `vi.spyOn()`**: Instead, use `vi.spyOn()` to mock specific methods or functions. This allows for:
  - Better type inference and safety.
  - More granular control over what is being mocked.
  - Easier restoration of original implementations (`mockRestore`).

#### Example

**❌ Avoid:**

```ts
vi.mock('../db/queries', () => ({
    getUser: vi.fn(),
}))
```

**✅ Prefer:**

```ts
import * as queries from '../db/queries'

vi.spyOn(queries, 'getUser').mockResolvedValue(mockUser)
```

### Development

This repository uses [Moon](https://moonrepo.dev/) to manage the workspace and tasks.

#### Setup

To get started, you don't need to install Node.js, Python, or pnpm manually. Moon handles the toolchain for you.

1. **Install Moon**:

    ```bash
    # MacOS / Linux
    curl -fsSL https://moonrepo.dev/install/moon.sh | bash

    # Windows
    irm https://moonrepo.dev/install/moon.ps1 | iex
    ```

2. **Initialize the workspace**:

    ```bash
    # This downloads the configured Node.js and Python versions
    moon setup
    ```

3. **Install the pre-commit hooks**:

    ```bash
    # This installs the Git hooks defined in .moon/workspace.yml
    moon sync hooks
    ```

#### Available Commands

Run tasks across the entire monorepo or for specific projects.

- **Run all tests**:

    ```bash
    moon run :test
    ```

- **Web App (`app`)**:

    ```bash
    moon run app:dev    # Start dev server
    moon run app:build  # Build for production
    moon run app:lint   # Lint code
    ```

- **Datasets (`synthetic-datasets`)**:

    ```bash
    moon run synthetic-datasets:generate -- 1000 --provider spotify             # Generate Spotify dataset
    moon run synthetic-datasets:generate -- 1000 --provider spotify --provider deezer  # Multiple providers
    moon run synthetic-datasets:generate -- 1000 --all-providers                # All providers
    moon run synthetic-datasets:generate-e2e                                    # Predictable e2e dataset
    moon run synthetic-datasets:generate -- --help                              # View all options
    moon run synthetic-datasets:test                                            # Run Python tests
    ```

- **Blog (`blog`)**:

    ```bash
    moon run blog:dev    # Start dev server
    moon run blog:build  # Build for production
    moon run blog:new-post -- decisions/<slug>.md  # Create a new ADR
    ```

- **E2E (`e2e`)**:

    ```bash
    moon run e2e:install-browsers # Install Playwright browsers
    moon run e2e:test-dev # Run tests alongside app dev server
    moon run e2e:test-ui # Run tests in interactive UI mode
    moon run e2e:codegen # Generate tests by recording actions
    moon run e2e:show-report # View the last test report
    moon run e2e:test    # Run tests against $URL, or against the built app (app:preview) when unset
    ```

> [!NOTE]
> Ensure `proto` is in your PATH to use `uv` `pnpm` and python and Node.js tools.
> `export PATH="$HOME/.proto/shims:$HOME/.proto/bin:$PATH"`

> [!NOTE]
> `moon run e2e:test-ui` and `moon run e2e:test-dev` start the application dev server (`moon run app:dev`) first, then run the tests.

## Architecture Decision Records (ADRs)

Significant technical decisions are documented as ADRs in `blog/content/decisions/`. These records capture the context, options considered, and rationale behind choices so future contributors understand *why* the project is built the way it is.

To create a new ADR:

```bash
moon run blog:new-post -- decisions/<slug>.md
```

For example:

```bash
moon run blog:new-post -- decisions/sql-formatting-tooling.md
```

This creates a new file at `blog/content/decisions/<slug>.md` with the Hugo frontmatter pre-filled. Edit the file to add the decision context, considered options, and outcome. Follow the structure of existing ADRs as a template.
