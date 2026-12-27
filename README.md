# Product Workspace

This repository holds shared development rules and a Dear Diary HTML reference. Start with the [workspace instructions](AGENTS.md).

## Local product checkouts

Each product has its own Git repository under `products/`. The parent repository ignores these checkouts. Product links resolve when the corresponding checkout is present locally.

| Product | Current scope | Local documentation |
| --- | --- | --- |
| Universal Billing & Inventory (LedgerPop) | Frontend billing and inventory workflows using React 19, Vite, and TypeScript | [Product brief](products/nexora/README.md) |
| Dear Diary | Client-first Next.js bookshelf and editor. Entries stay in memory and reset on reload. Encrypted local persistence and optional user-owned cloud sync are planned. | [Product brief](products/dear-diary/README.md) · [Development instructions](products/dear-diary/AGENTS.md) |
| Sagi Services | Static website built with Astro and React | [Project README](products/sagiservices-static/README.md) |

## Tools

| Tool | Use |
| --- | --- |
| [Lesson voices](tools/voice/README.md) | Makes the English and Tamil speech of the in-app lessons of LedgerPop |
| [Pitch video](tools/pitch-video/README.md) | Makes the one-minute LedgerPop video for shop owners, in English and Tamil |
| [Claude Code usage](tools/claude-usage/README.md) | Shows Claude Code tokens and estimated cost on a local page |

## Working directories

At the workspace root, `bun run dev`, `bun run lint`, and `bun run build` serve, validate, and build the HTML reference. For product work, run the commands documented by that product from its own checkout.
