# Verification and Git

## Verify the change in its owning checkout

- Add or update tests for changed behavior, especially domain rules, persistence, encryption boundaries, and synchronization.
- Start with the narrowest relevant check, then run the full available checks before handoff. Include formatting, type-checking, linting, and tests when the checkout provides those scripts.
- For documentation changes, resolve edited links from their source files and verify documented commands against the owning project's scripts or tooling.
- Report which checks ran and their results. If a check cannot run, give the exact command and blocker.

## Review and handoff

- Preserve Git history and unrelated user changes. When commits are requested, make them small and descriptive.
- Keep generated build output, local databases, secrets, editor state, and dependency folders out of commits. Keep product changes in the owning product repository.
- In pull requests, explain what changed, why, how it was verified, and any follow-up work.
