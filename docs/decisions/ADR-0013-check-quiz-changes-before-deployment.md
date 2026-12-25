# ADR-0013 · Check quiz changes before deployment

- **Status** · Accepted for implementation
- **Date** · 2026-11-28
- **Decided by** · Nayan asked for GitHub testing, code review, and CI/CD. The assistant chose the checks and a deployment gate that works on the current plan.

## Context

Cloudflare deploys the private repository's `main` branch automatically. The repository has no automated tests or pull request review template. Branch protection was not available for a private repository on the current GitHub plan.

## Options considered

- Use GitHub's private branch protection to require checks and approval. This would require a plan change, and a required approval would also need a second reviewer.
- Deploy from GitHub Actions. The workflow could run all tests before a deploy, but it would need a separate Cloudflare credential and would replace the working Git connection.
- Keep the connection and run the core verification script as part of Wrangler's build. Use GitHub Actions for the same checks plus a phone-sized Playwright smoke test, and use pull requests for code review.

## Decision

Use a pull request template and a GitHub Actions workflow to check proposals and changes on `main`. Run the core verification script automatically from Wrangler before Cloudflare publishes the Worker. Keep GitHub private, with the pull request review and browser check reviewed before merging.

## Why

The deploy command itself can stop on a test failure even with the current GitHub plan. Node's built-in test runner and SQLite can exercise the stored sign-up path without a real database connection. Playwright is a development dependency for checking what a buyer sees in the browser. Both checks use sample data and no production credentials.

## Consequences and evidence

Actions uses the repository's plan allowance. The review decision and browser check are visible on the pull request. GitHub does not enforce them on this private plan. A failed core check stops Wrangler before upload. [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [Wrangler custom builds](https://developers.cloudflare.com/workers/wrangler/custom-builds/) · [Playwright CI](https://playwright.dev/docs/ci)

## Revisit if

The project adds a second reviewer, the account adopts private branch protection, or browser tests need to become a mandatory part of the deploy command.
