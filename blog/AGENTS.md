# Blog — AGENTS.md

Gohugo-based site.

[Root AGENTS.md](../AGENTS.md)

## Commands

```bash
moon run blog:dev                                          # Dev server (drafts + future + expired), prints Hugo warnings
moon run blog:build                                        # Production build → public/, fails on any Hugo warning
moon run blog:clean                                        # Remove public/
moon run blog:new-post -- content/articles/my-post.md     # New article from its section archetype
```

Moon's Go version (`go.version` in `.moon/toolchains.yml`) must equal the `go` directive of `go.mod` (its `toolchain` directive if it has one): an older Go downloads that Go in every build, and a newer one builds with itself, so the versions drift unnoticed. `moon run blog:check-go-version`, a dependency of `blog:build`, fails when they differ.

## Structure

| Path | Purpose |
|------|---------|
| `content/` | Markdown content, one folder per section |
| `content/articles/` | Showcase articles (hero image, sharing bar) |
| `content/decisions/` | Architectural decision records, MADR template |
| `content/specs/` | Feature specifications |
| `archetypes/` | Front matter templates per section, used by `new-post` |
| `assets/` | Images, CSS |
| `static/` | Static files served as-is |
| `themes/` | Hugo themes (git submodule) |
| `config/` | Hugo configuration |
