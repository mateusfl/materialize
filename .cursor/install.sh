#!/usr/bin/env bash
set -euo pipefail

# Cursor's default image ships Node but not bun (the project's package manager),
# so install it on first run and reuse it on subsequent, snapshotted boots.
if ! command -v bun >/dev/null 2>&1; then
	curl -fsSL https://bun.sh/install | bash
fi
export BUN_INSTALL="${BUN_INSTALL:-$HOME/.bun}"
export PATH="$BUN_INSTALL/bin:$PATH"

# Install dependencies exactly as pinned by bun.lock.
bun install --frozen-lockfile

# Generate SvelteKit's ./.svelte-kit types so `check`/`dev` work immediately.
bun run prepare

# Playwright browser for the e2e suite. The base image already provides the
# required system libraries, so no `--with-deps` step is necessary.
bunx playwright install chromium
