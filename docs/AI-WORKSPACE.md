# Workspace development rules

Start at the [workspace entry point](../AGENTS.md). Before changing a product, read its brief and local instructions, then consult the guides relevant to the change.

| Read when | Guide |
| --- | --- |
| Writing TypeScript, changing a UI, or defining a domain or integration boundary | [Coding standards](rules/coding-standards.md) |
| Handling user data, storage, logging, or third-party integrations | [Privacy and data](rules/privacy-and-data.md) |
| Choosing checks, reviewing a diff, or preparing a handoff | [Verification and Git](rules/verification-and-git.md) |

## Before changing code

Inspect the existing implementation before proposing an abstraction. State assumptions when requirements are ambiguous. Keep changes focused and easy to review. Add dependencies, services, or infrastructure only when there is a clear reason.

## Product boundaries

LedgerPop has a React frontend and a local Go API backed by PostgreSQL. Dear Diary is client-first. Keep their runtimes independent. Share conventions or small packages only when doing so reduces duplication and preserves product independence.

Update the relevant product brief before introducing backend services, database migrations, authentication servers, or provider-specific cloud infrastructure.

## Definition of done

The change delivers the requested behavior within the product's scope. Run and report the relevant checks, update documentation when behavior or setup changes, and review the diff for secrets and unrelated files.
