Keep admin and catalog routes distinct. Check English, Spanish and Catalan. Render enabled capabilities only. Never infer authorization from navigation.
Prefer Angular standalone, inject(), input(), output(), signals, computed and RxJS. Separate HTTP transport, OIDC, profile and capability state. Use Cascadia Code for technical values. Page indexes are zero-based on the wire and one-based in the UI. Use documented response shapes without adding a generic API envelope. Keep visible focus and labels for status colors.

## Angular and interaction

- Use strict TypeScript and strict templates. Prefer unknown plus narrowing over any. Use kebab-case filenames, a matching template/style/test stem and colocated .spec.ts tests. Organize by feature. Keep reusable primitives separate from domain components. Prefer standalone, lazy feature routes and mr- selectors.
- Group injected dependencies, readonly inputs/outputs, state and computed values before methods. Use protected for template-only members. Name handlers by intent. Keep lifecycle hooks short and implement their interfaces. Prefer built-in control flow and track rows by stable ID. Avoid effects for derived state. Cancel stale searches and dispose long-lived subscriptions.
- Keep templates focused on presentation. Use typed reactive forms for complex workflows, labels above inputs, associated errors and preserved values on recoverable failures. Prefer native buttons and links, keyboard-operable controls and accessible names. Restore focus after modal dialogs and keep actions reachable on small screens.
- Use the A+C sidebar layout with independent normal and compact density, persisted collapse and a read-only TV simulation per profile. Never persist simulated playback or mutate profile history. Use semantic tokens, shared spacing and typography, visible focus, localized empty/error/loading states and non-color status labels. No global scaling. Compact mode reduces whitespace before font size. Keep horizontal overflow local to wide grids. Align numbers right, preserve filter state, and distinguish page selection from all matching records.
- Verify light and dark themes, keyboard, touch, long translations, mobile and desktop. Use deterministic synthetic fixtures, Playwright role selectors and reviewed snapshots. Never replace baselines solely to silence failures. Report which browsers were tested.

## Agent coordination

Respect the approved contracts and task ownership established by the root AGENTS.md. Do not edit another agent's assigned files, shared contracts or repository-wide settings without agreement from the main session. Report actual checks and any unavailable runtime or hardware. Do not independently spawn agents; request specialist input through the main session.
