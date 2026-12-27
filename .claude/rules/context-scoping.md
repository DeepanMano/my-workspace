# Context scoping

This workspace holds several independent repos. Never search all of it.

## Rules

1. Search only the product named in the task. If none is named and the map does not settle it, ask first.
2. Go directly to the folder in the path map. Use Grep or Glob there before reading files.
3. Read only files connected to the task. For a large file, read only the part you need.
4. To copy a pattern, read one good example, not every file in the folder.
5. Ask before widening to another product. Within LedgerPop, `apps/web` and `apps/api` may both be needed for one feature.

## LedgerPop: `products/ledgerpop/`

| Task mentions | Start in |
|---|---|
| Sale, checkout, invoice, print, customers, returns, shifts, sales reports | `apps/web/src/features/billing/`, `apps/api/internal/billing/` |
| Products, stock, lots, stocktake, barcode labels | `apps/web/src/features/inventory/`, `apps/api/internal/inventory/` |
| Product import, file upload | `apps/web/src/features/inventory/imports/`, `apps/api/internal/productimport/` |
| Purchase orders, suppliers | `apps/web/src/features/procurement/`, `apps/api/internal/procurement/` |
| Company, branches, team, roles, settings | `apps/web/src/features/accounts/`, `apps/api/internal/accounts/` |
| Login, session, 2FA, access checks | `apps/web/src/features/auth/`, `apps/api/internal/auth/` |
| Platform admin app (companies, owner sign-ins) | `apps/admin/src/`, `apps/api/internal/accounts/` |
| Audit logs | `apps/web/src/features/audit/`, `apps/api/internal/platform/audit.go` |
| Dashboard, overview, trends | `apps/web/src/features/overview/` |
| Realtime updates | `apps/web/src/shared/hooks/`, `apps/api/internal/events/` |
| Routes, navigation, layout | `apps/web/src/app/` |
| API client, shared UI, formatting | `apps/web/src/shared/` |
| Database schema, migrations | `apps/api/internal/platform/migrations/` |
| API startup, route registration | `apps/api/cmd/api/` |

## Dear Diary: `products/dear-diary/`

| Task mentions | Start in |
|---|---|
| Shelves, covers, search, book pages, editor | `src/features/bookshelf/components/` |
| Create or open journal dialogs | `src/features/bookshelf/dialogs/` |
| Library state, vault, encryption, page layout logic | `src/features/bookshelf/model/` |
| Routes, app layout | `src/app/` |
| Theme, global styles | `src/styles/`, `src/app/globals.css` |
| End-to-end tests | `tests/` |
| Requirements | `docs/` |

## Sagi Services: `products/sagiservices-static/`

| Task mentions | Start in |
|---|---|
| A page (home, about, contact, solar, tender, certification) | `src/screens/`, then `src/layouts/<page>/` |
| Registration services | `src/layouts/registration/`, `src/routes/registrations.ts` |
| Navbar, footer | `src/layouts/` |
| English or Tamil text | `public/locales/` |
| Routes | `src/routes/`, `src/pages/` |
| Language or theme state | `src/redux/` |
| Styles | `src/styles/` |

## Never search

- `node_modules/`, `dist/`, `build/`, `.next/`, `.astro/`, `.pnpm-store/`, `test-results/`, lock files, `*.tsbuildinfo`
- The large design files in the workspace root (`*.svg`, `dear_diary_*.html`, `open_book_*.tsx`), unless the task names them

Dear Diary's `AGENTS.md` points to Next.js guides in `node_modules`, which is blocked here. Check the version in its `package.json` and use the official Next.js docs online for that version instead.
