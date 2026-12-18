<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Agent docs

Read the file for the task before changing code. The Next.js block above stays in this file because `next dev` rewrites it here.

| Topic        | File                                                     |
| ------------ | -------------------------------------------------------- |
| Commits      | [docs/agent/commit.md](docs/agent/commit.md)             |
| Tests        | [docs/agent/testing.md](docs/agent/testing.md)           |
| Architecture | [docs/agent/architecture.md](docs/agent/architecture.md) |

## Deprecated APIs

- Do not introduce deprecated APIs in new or modified code. Treat TypeScript, framework, library, linter, and editor deprecation warnings as issues to fix, not warnings to suppress.
- When a touched file already uses a deprecated API, migrate that usage to the documented replacement within the same change when it can be done safely and within scope.
- Read the installed package's type declarations, release notes, or official documentation before choosing a replacement. Do not hide the warning with casts, aliases, disabled rules, or ignore comments unless the deprecated API is unavoidable and the reason is documented next to the suppression.
- After migrating, run the relevant type check, formatter or linter, and tests. Search the changed scope for remaining uses of the deprecated symbol.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
