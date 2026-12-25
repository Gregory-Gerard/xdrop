# Repository Guidelines

## Project Structure

xDrop is a Laravel app for sharing files and text through a four-digit code. Start in `routes/` for HTTP endpoints and `app/` for application logic.

Laravel serves the Blade shell. Inertia maps responses to React pages in `resources/js/pages/` and passes data as typed props. Keep shared layouts and components in `resources/js/`, Tailwind styles in `resources/css/`, and static assets in `public/`.

Use Inertia's `Link` and `router` for internal navigation and `useForm` for submissions. Keep native links for downloads and external pages.

## Local Development and Builds

Follow the [README](README.md) for first-time setup. The commands below assume `alias sail='./vendor/bin/sail'`.

Run `sail up -d --wait` to start Laravel and MySQL, then `sail npm run dev` for hot reload. Use `sail npm ci` after switching between host and container builds because Vite uses platform-specific binaries.

Local storage supports signed downloads. To test S3, set `FILESYSTEM_DISK=s3` and configure `AWS_*` for a development bucket. Run `sail artisan schedule:work` to test automatic transfer cleanup.

## Coding Style and Naming

Follow `.editorconfig` with UTF-8, LF, four spaces, and two spaces for YAML. Format PHP with `sail pint` and frontend code with `sail npm run format` (Oxfmt, double quotes for JSX attributes and single quotes for TypeScript strings). Use PascalCase for PHP classes and React components, camelCase for functions, and French for user-facing copy.

Reuse shadcn components through `@/components/ui`. Compose related parts as `Card.Root` and `Card.Title`. Use Base UI's `render` for polymorphism, `cva` for variants, and `cn` to merge Tailwind classes.

## Testing

Run `sail pint --test`, `sail npm run typecheck`, `sail npm run lint` (Oxlint), and `sail npm run format:check` before submitting. Run `sail npm run build` before `sail test` so Blade can load the Vite manifest. PHPUnit uses in-memory SQLite. Run `sail test --testsuite=Feature` for HTTP tests alone.

Put isolated PHPUnit tests in `tests/Unit/` and request tests in `tests/Feature/`. Use names like `TransferTest.php` and `test_unknown_code_returns_404`. Coverage targets `app/` with no minimum threshold.

## Commits and Pull Requests

Recent commits commonly use `feat:`, `fix:`, or `chore:` followed by a short summary. Describe the behavior change, link relevant issues, and include test results and screenshots for UI changes. Only pushing a new `v*` tag (e.g. `v1.2.3`) triggers production deployment after CI passes.
