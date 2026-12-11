# Build and publishing — nestjs-router-eth

How the packages of this repository are built, what goes into a published package, how versions are chosen and how a release is made. The current state; history is in git.

## Packages

| Package | Folder | tsc target |
|---|---|---|
| `@ethberry/nestjs-router-eth` | `.` | es2022 |

`@ethberry/nestjs-viem` is the former name of this package: deprecated on npmjs with a pointer here (GitHub Packages has no deprecation), its versions stay installable.

Three lines are published:

| Line | Branch | Module format | NestJS | Cosmos EVM (`viemTransport`) | dist-tag |
|---|---|---|---|---|---|
| 3.x | `main` | ESM | 12 | yes | `latest` |
| 2.x | `2.x` | ESM | 12 | no | `release-2` |
| 1.x | `1.x` | CommonJS | 11 | no | `release-1` |

The 1.x and 2.x lines carry the Ethereum fixes of `main`, without `viemTransport` (the Cosmos EVM workaround, ADR 0001): their client uses viem's plain `http()`. Their `manual.yml` publishes under their own dist-tag (a dist-tag must not be a semver range), so `latest` stays on `main`. A consumer picks a line by dist-tag: `npm i @ethberry/nestjs-router-eth@release-1` (or `@release-2`).

## Build

- `npm run build` compiles with `tsc` into `dist/` (`prebuild` empties it). ESM: `"type": "module"`, `module`/`moduleResolution` `nodenext`, exports from `dist/index.js` with `.d.ts` and source maps. A second entry `./providers` (`dist/providers/index.js`) holds the providers that read the env through `@nestjs/config`; that peer is optional (`peerDependenciesMeta`), and the main entry never imports it, so an app without `@nestjs/config` installs and runs the router.
- Targets in use: es2022 (1). A package that must run in older engines is the exception, not the rule; es5 is not used (async ESM code needs ES2015+).
- Tests, stories and test helpers are excluded from the build by the `exclude` list of each `tsconfig.json` (`*.spec.*`, `*.test.*`, `*.stories.*`, `test-utils.*`, `__mocks__`); tests type-check through `tsconfig.test.json` (the specs and `vitest.config.ts`). The `.npmignore` drops them again, so a leaked compiled spec would still not ship.
- Not obfuscated: single-package repositories publish plain code (ADR 0001 in common-packages).

## What a published package contains

- `dist/`, `README.md`, `package.json`, plus `CHANGELOG.md` / `LICENSE` where present. Nothing else.
- The guard is the root `.npmignore`: `src`, `tsconfig*.json`, `vitest.config.*`, `**/*.spec.*`, `**/*.test.*`, `**/*.stories.*`, `**/test-utils.*`, `**/__mocks__`, `.env*`, `AGENTS.md`, `CLAUDE.md`, `docs/`, `eslint.config.mjs` and dot-files, and the local dev-chain files (`besu`, `genesis.json`, `docker-compose.yml`, the node key `key`).
- Check before a release: `npm pack --dry-run` in a package folder lists exactly what will ship.

## Dependencies and peers

- Exact versions in `dependencies` / `devDependencies`; a range only in `peerDependencies`, one `^` range, never an OR (`^12.0.0`, not `^11.0.0 || ^12.0.0`), starting at the devDependency version it is built and tested with.
- A library that owns shared state (React, MUI, react-hook-form, Nest, wagmi, firebase, …) or that the consuming app also installs (viem) is a peer plus an exact devDependency, never a pinned dependency: a pinned copy is a second context / DI container, or pins the app's version.
- Types that viem already exports (`Abi`) are imported from viem, not from its own dependencies (`abitype`): a pinned copy of those would be a second one next to viem's.
- The standalone check: `npm pack`, install the tarball into an empty folder outside the repository (npm installs the peers), compile a minimal Nest app that imports `EthRouterModule` with `skipLibCheck: false`, and run it against the local Besu until the first block event.

## Versions

- `npm version minor|patch`, always named by hand: a breaking change is a minor, a fix a patch; a major only with the user's explicit yes for that release: bumps `package.json`, commits `[Manual release] [skip ci] <version>`, tags `v<version>`.

## Release

Registries: GitHub Packages `https://npm.pkg.github.com/` and npmjs `https://registry.npmjs.org/` (public). A consumer maps `@ethberry` to GitHub Packages and holds a token with `read:packages`.

**Manual (local), the usual way while GitHub Actions minutes are out**, from a clean checkout of `origin/main`:

1. `git fetch && git checkout -B main origin/main`; `npm ci`; `npm run build`.
2. `npm version minor|patch -m '[Manual release] [skip ci] %s'`.
3. GitHub Packages: `npm publish --@ethberry:registry=https://npm.pkg.github.com/`.
4. npmjs: `npm publish --access public` with a user config that maps `@ethberry` to npmjs and holds `//registry.npmjs.org/:_authToken=${NPM_TOKEN}` (the token only in the environment, never in a file in the repository).
5. `git push && git push --tags`.

A 401 from npmjs (`npm whoami`) means the token expired or was revoked; a 404 on `PUT` means the request went to the wrong registry or the token cannot write the `@ethberry` scope.

**CI** (GitHub Actions):

- `ci-test.yml`: tests, started by hand. Both workflows authenticate to GitHub Packages before `npm ci`: the lockfile resolves the `@ethberry` dev packages there.
- `manual.yml`: workflow_dispatch release with the required input `bump` (`patch` | `minor`, no default; the workflow offers no major): the manual steps above, both registries.

Secrets the workflows read: `GITHUBEMAIL`, `GITHUBTOKEN`, `NPM_EMAIL`, `NPM_TOKEN`, `NPM_USER`. `NPM_TOKEN` is an npmjs token that can publish `@ethberry/*`; `GITHUBTOKEN` / `GITHUBEMAIL` push the release commit and publish to GitHub Packages.

Both publish steps are plain `npm publish --registry <registry>`: a failure fails the step, and success logs `+ @ethberry/nestjs-router-eth@<version>`. `package.json` `publishConfig.registry` points to GitHub Packages, so the npmjs step names its registry; the `@ethberry:registry` line the step before it appends to `.npmrc` points there too.

`npm deprecate` / `npm unpublish` by hand: a user `~/.npmrc` that maps `@ethberry` to GitHub Packages wins over `--@ethberry:registry=…` on the command line for the write (the read honours the flag). Run them in a folder whose own `.npmrc` maps `@ethberry` to npmjs. Check a release on npmjs with `curl` of the tarball (`https://registry.npmjs.org/@ethberry/nestjs-router-eth/-/nestjs-router-eth-<version>.tgz`), not `npm view`, which that mapping sends to GitHub Packages.
