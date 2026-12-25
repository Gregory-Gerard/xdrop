# Repository Guidelines

## Laravel and Inertia

Trace requests from `routes/` through `app/` to typed page props in `resources/js/pages/`. Keep shared UI in `resources/js/components/`. Write UI copy in French.

Use Inertia's `Link` or `router` for internal navigation, including links that open in a new tab. Use `useForm` for submissions and native links for downloads and external pages.

## React Implementation and Review

Before implementing or reviewing React changes, apply [vercel-composition-patterns](.agents/skills/vercel-composition-patterns/SKILL.md).

1. **Check existing primitives.** Search `@/components/ui` first. Install missing primitives with the shadcn CLI, then customize them.
2. **Compare callers.** Extract repeated behavior into one component. Let children supply content and Base UI's `render` control the element. For example, `CopyButton` accepts a label as children and `render={<Button variant="ghost" />}` for the link action.
3. **Locate shared state.** Lift it to the nearest common parent. The code and link buttons share one `useClipboard()` instance so only the latest copy shows a check.

### Tailwind

Write utilities directly in JSX or inline `cn` calls so Oxfmt can sort them. Prefer scale values like `font-bold`. For repeated markup, extract a component that merges `className` overrides with `cn`. Reserve class constants for private `cva` recipes behind explicit variants like `Transfer.Form` and `Transfer.Status`.

### File Order

Define the public component first, then its local components and helpers in call order. Leave a blank line before each effect, local function and final return. Use named imports and exports for hooks and utilities. Reserve namespaces for compound components like `Card.Root` and `Card.Title`.

## Development and Verification

For setup, hot reload and pre-PR checks, follow the [Sail instructions](README.md#développement-avec-laravel-sail). After switching between host and container builds, run `./vendor/bin/sail npm ci` to refresh Vite's native binaries. Run `./vendor/bin/sail npm run build` before PHPUnit so Blade can load the Vite manifest.

Put isolated PHPUnit tests in `tests/Unit/` and HTTP tests in `tests/Feature/`. Name tests after observable behavior, e.g. `test_unknown_code_returns_404`.

For transfer UI changes, verify two round trips on mobile and desktop. Send multiple files with a message, then text alone. Retrieve each transfer and compare its contents with the original.

## Commits and Pull Requests

Use Conventional Commits such as `feat:` or `fix:`. Describe behavior changes, link relevant issues and report check results. Include screenshots for UI changes. Pushing a new `v*` tag triggers production deployment after CI passes.
