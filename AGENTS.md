# Repository Guidelines

## Project Structure

xDrop is a Laravel app for sharing files and text through a four-digit code. Start in `routes/` for HTTP endpoints and `app/` for application logic.

Keep Blade templates, JavaScript, and Tailwind styles in `resources/`. Match each page's JavaScript module name to its Blade template. Static assets go in `public/`.

## Local Development and Builds

Follow the [README](README.md) for first-time setup. The commands below assume `alias sail='./vendor/bin/sail'`.

Run `sail up -d --wait` to start Laravel and MySQL, then `sail npm run dev` for hot reload. Use `sail npm ci` after switching between host and container builds because Vite uses platform-specific binaries.

Local storage supports signed downloads. To test S3, set `FILESYSTEM_DISK=s3` and configure `AWS_*` for a development bucket. Run `sail artisan schedule:work` to test automatic transfer cleanup.

## Coding Style and Naming

Follow `.editorconfig` with UTF-8, LF, four spaces, and two spaces for YAML. Run `sail pint` to format PHP or `sail pint --test` to check it. Use PascalCase for PHP classes and camelCase for JavaScript functions. Keep user-facing copy in French.

## Testing

Run `sail npm run build` before `sail test` so Blade can load the Vite manifest. PHPUnit uses in-memory SQLite. Run `sail test --testsuite=Feature` for HTTP tests alone.

Put isolated PHPUnit tests in `tests/Unit/` and request tests in `tests/Feature/`. Use names like `TransferTest.php` and `test_unknown_code_returns_404`. Coverage targets `app/` with no minimum threshold.

## Commits and Pull Requests

Recent commits commonly use `feat:`, `fix:`, or `chore:` followed by a short summary. Describe the behavior change, link relevant issues, and include test results and screenshots for UI changes. CI checks Pint, builds assets, and runs PHPUnit. Only pushing a new `v*` tag (e.g. `v1.2.3`) triggers production deployment after CI passes.
