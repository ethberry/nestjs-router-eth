# nestjs-router-eth

`@ethberry/nestjs-router-eth`: a NestJS microservice transport on viem that routes blockchain events to controllers. A single package, not a monorepo.

## Place in the package levels

Level 1: no dependencies on other `@ethberry/*` runtime packages. Released before the repositories that use it.

## Commands

- Base branch: `main`.
- Install: `npm ci` (the lockfile is committed; it resolves the `@ethberry` dev packages from GitHub Packages, so an install needs a token with `read:packages`).
- Build: `npm run build` (`tsc`). Test: `npm run test`. Lint: `npm run lint`.
- The tests need the local Besu of `docker-compose.yml`: `JSON_RPC_ADDR` for the test's own client, `RPC_URL` and `CHAIN_ID` for the router's `rpcUrl` and `chainId` options.
- CI (`ci-test.yml`) on a PR: install, build, lint, test.
- Release: `gh workflow run manual.yml --repo ethberry/nestjs-router-eth --ref main -f bump=minor|patch` (`--ref 2.x` for this line). The workflow runs `npm version` and publishes to GitHub Packages and to npmjs (public).

## Gotchas

- ESM only (`nodenext`, `.js` in relative imports). Jest runs with `NODE_OPTIONS=--experimental-vm-modules`.
- The version is set by the release workflow (`npm version`), not by conventional commits. Always name `bump`: a breaking export change is `minor`, a fix is `patch`. The workflow offers no major; one would need the user's explicit yes for that release.
- `viem` is a peer: one copy per app.
- Dependency versions change only through Renovate.

## Docs

Usage is in `README.md`. Rules are in `.claude/rules/`, synced from the shared agent kit.
