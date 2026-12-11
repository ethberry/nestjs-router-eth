# nestjs-router-eth

`@ethberry/nestjs-router-eth`: a NestJS microservice transport on viem that routes blockchain events to controllers. A single package, not a monorepo.

## Place in the package levels

Level 1: no dependencies on other `@ethberry/*` runtime packages. Released before the repositories that use it.

## Commands

- Base branch: `main`.
- Install: `npm ci` (the lockfile is committed; it resolves the `@ethberry` dev packages from GitHub Packages, so an install needs a token with `read:packages`).
- Build: `npm run build` (`tsc`). Test: `npm run test`. Lint: `npm run lint`.
- The tests need the local nodes of `docker-compose.yml`: `besu` (`JSON_RPC_ADDR` for the test's own client, `RPC_URL` for the router's `rpcUrl` option and the `/providers` specs) and `tron` (TRE on 9190, `docs/tron.md`; a stopped one is recreated, never restarted: `docker compose up -d --force-recreate tron`).
- Besu's host ports come from `BESU_HTTP_PORT`, `BESU_WS_PORT`, `BESU_GRAPHQL_PORT` and `BESU_P2P_PORT` (the usual ports when unset), so it runs next to another stand's Besu; then `JSON_RPC_ADDR` and `RPC_URL` name the same HTTP port in the shell, which wins over `.env`.
- CI (`ci-test.yml`) on a PR: install, build, lint, test.
- Release: `gh workflow run manual.yml --repo ethberry/nestjs-router-eth --ref main -f bump=minor|patch`. The workflow runs `npm version` and publishes to GitHub Packages and to npmjs (public).

## Gotchas

- ESM only (`nodenext`, `.js` in relative imports).
- Tests run on Vitest (`vitest.config.ts`): project `unit` is `npm test`, project `integration` is `npm run test:integration`. `unplugin-swc` compiles the specs, because vite's own transform cannot read Nest's parameter decorators (`@Payload`, `@Ctx`) or emit the decorator metadata Nest's DI needs. Files run one at a time: they share the local chains and their accounts.
- The version is set by the release workflow (`npm version`), not by conventional commits. Always name `bump`: a breaking export change is `minor`, a fix is `patch`. The workflow offers no major; one would need the user's explicit yes for that release (`packages` rule).
- `viem` is a peer: one copy per app.
- Dependency versions change only through Renovate.

## Docs

Usage is in `README.md`. Rules are in `.claude/rules/`, synced from the shared agent kit.
