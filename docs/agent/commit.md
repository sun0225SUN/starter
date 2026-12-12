# Commit workflow

## Workflow

- Commit only when the user explicitly asks. Push only when the user explicitly asks to push.
- When splitting a large working tree into multiple commits, present the proposed headers and bullet lists first. Wait for user confirmation before running `git add` or `git commit`.
- Stage only intended changes and review them with `git diff --cached` before committing. Keep unrelated edits, secrets, and `.env` files out of commits.
- Agents create commits non-interactively and leave the `czg` prompt to human contributors.
- Run relevant checks before committing. Let Lefthook run normally and never use `--no-verify`. `pre-commit` runs tailwind-lint and Biome on supported staged files and re-stages fixes. `commit-msg` validates the message with Commitlint. `pre-push` runs `bun run test`.

## Message format

Write the header and body in English.

```text
:recycle: refactor(home): colocate bear demo

- Keep the bear counter and its store inside the home slice
- Run the existing counter tests alongside the relocated store
```

- **Header** uses `:emoji: type(scope): subject`. Use an imperative, lower-case subject without a trailing period. Keep the entire header at most 50 characters and state a concrete outcome.
- **Scope** names the primary module, such as `home`, `theme`, or `i18n`. Omit it when the change has no single owner. Add `!` before the colon for breaking changes.
- **Emoji** goes at the start of the header and follows the fixed mapping `feat` → `:sparkles:`, `fix` → `:bug:`, `docs` → `:memo:`, `style` → `:lipstick:`, `refactor` → `:recycle:`, `perf` → `:zap:`, `test` → `:white_check_mark:`, `build` → `:package:`, `ci` → `:ferris_wheel:`, `chore` → `:hammer:`, and `revert` → `:rewind:`.
- **Body** is required. Leave a blank line after the header, then write one sentence per hyphenated bullet, with up to 100 characters per line. Describe specific behavior, edge cases, and tests. Keep file paths and prose paragraphs out of the body.

## Scoping and grouping

- Keep each commit focused on one independently revertible product or engineering change. Order commits by dependency and put foundations first.
- Group small changes that serve the same outcome to keep the commit count reasonable.
- Keep all changes to a file in the same commit, even if it spans multiple topics. Avoid splitting its hunks across commits.
