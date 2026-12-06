# Coding standards

These rules apply to implementation work across the workspace.

- Prefer simple, explicit code. Keep UI, domain logic, persistence, and integration code separate. For example, test invoice totals in the billing domain and format them for display in the UI.
- Use strict TypeScript. Avoid `any`. If an escape hatch is unavoidable, keep it local and document why.
- Validate external input where it enters the application. For example, parse an imported record as `unknown`, check its fields, then pass a typed model to domain code.
- Design loading, empty, error, and offline states for the flows where they occur.
- Use semantic HTML, keyboard-accessible controls, visible focus, useful labels, and sufficient contrast.
