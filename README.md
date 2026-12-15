# NestJS Router ETH (1.x, CommonJS)

Ethereum transport routes blockchain events directly to controllers. The 1.x line is CommonJS for NestJS 11; the
current ESM line for NestJS 12 is on `main`. `@ethberry/nestjs-viem` is the former name of this package.

## Installation

```shell script
$ npm i --save @ethberry/nestjs-router-eth@release-1
```

Peers: `@nestjs/common`, `@nestjs/core`, `@nestjs/microservices`, `@nestjs/schedule`, `rxjs`, `viem`. `@nestjs/config`
is an optional peer: only the `/providers` entry needs it.

### Code quality

```sh
docker compose up -d
npm t
```

### How to use:

Import `EthRouterModule.forRoot(options)` or `forRootAsync` (options `IEthRouterModuleOptions`) once, in the app's
root module, and `EthRouterModule.forFeature()` in each module that injects `EthRouterService`. The app has one router
(client, service, block listener, registry), however many modules import `forFeature()`; only the inner module that
holds the options is global. The options name the node the router reads (`rpcUrl`, `chainId`) besides `fromBlock`,
`latency`, `chunkSize`, `cron` and `debug`; the router builds its own client from them, so the main entry needs no
`@nestjs/config`. Check [eth-router.service.spec.ts](src/eth-router.service.spec.ts)

`@ethberry/nestjs-router-eth/providers` holds the app's own clients from the env through `ConfigService`:
`chainProvider` (`CHAIN_PROVIDER`, from `RPC_URL`, `CHAIN_ID`), `ethClientProvider` (`ETH_CLIENT`) and
`ethAccountProvider` (`ETH_ACCOUNT`, from `PRIVATE_KEY`). Each value is required: a missing one fails at start.

The router never serializes logs or event args to JSON. They hold bigints: an app that logs or stores them as JSON
patches `BigInt.prototype.toJSON` itself. A log that does not fit its entry's ABI is logged with its
`transactionHash:logIndex` and skipped; the `debug` option also logs the decode error.

### Contracts registered from a handler

A handler may call `updateRegistry` for a contract it learns about (a factory's `Deployed` event). The listener then
reads the current range again for that contract, so its events from the same range are delivered, once.

A handler may also call `getPastEvents` itself. That call does not wait for the handlers of its events: they run after
the current handler, one at a time. Its events come in addition to the listener's own, so re-reading a new contract's
range from a handler delivers those events twice; with the above, there is no need to.
