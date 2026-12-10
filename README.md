# @ethberry/nestjs-router-eth

A NestJS transport on viem: reads contract logs block range by block range and routes each decoded event to the controller methods whose `@EventPattern({ contractType, eventName })` matches.

## Installation

```shell script
npm i --save @ethberry/nestjs-router-eth
```

## Peers

`@nestjs/common`, `@nestjs/core`, `@nestjs/config`, `@nestjs/microservices`, `@nestjs/schedule`, `rxjs`, `viem`.

## Exports

- `EthRouterModule` (`register` / `registerAsync` with `IEthRouterModuleOptions`), `EthRouterService`.
- `EthRouterService`: `updateRegistry(contract)`, `getRegistry()`, `getPastEvents(registry, fromBlock, toBlock, chunkSize?)`, `getLastBlock()`, `getLastProcessedBlock()`, `listen()` (one cycle; the cron calls it).
- Providers and tokens: `ETH_CLIENT` (a public client), `ETH_ACCOUNT` (from `PRIVATE_KEY`), `ETH_WALLET` (a wallet client that sends as `ETH_ACCOUNT` on `CHAIN_PROVIDER`, over `ethTransport()`), `CHAIN_PROVIDER` (from `RPC_URL`, `CHAIN_ID`), `ethTransport()`.
- `BLOCK_EVENT`, `waitForConfirmation`, `delay`.
- Types: `IContractOptions`, `ILogEvent`, `ILogContext` (the context of a log handler, `@Ctx()`), `IBlockEvent`, `IEthRouterModuleOptions`.

The router never serializes logs or event args to JSON. They hold bigints: an app that logs or stores them as JSON
patches `BigInt.prototype.toJSON` itself.

## Configuration

- `RPC_URL`, `CHAIN_ID` (env, through `ConfigService`): the chain the module's client reads. Both are required: without one the module fails to start. `PRIVATE_KEY`: the account of `ETH_ACCOUNT` and `ETH_WALLET`, required by them.
- Module options (`IEthRouterModuleOptions`): `fromBlock` (where to start), `latency` (blocks to stay behind the head; 0 on chains that make blocks only on transactions), `chunkSize` (blocks per `eth_getLogs`, 0 = one request), `cron`, `debug` (also log the error of an undecodable log; the log's position is logged always).

## Example

```ts
@Controller()
export class TokenController {
  @EventPattern({ contractType: "ERC20_TOKEN", eventName: "Transfer" })
  public transfer(@Payload() event: ILogEvent<{ from: string; to: string; value: bigint }>, @Ctx() log: ILogContext) {}
}

// once the contract is known (on start, or from a factory's Deployed handler)
ethRouterService.updateRegistry({
  contractType: "ERC20_TOKEN",
  contractAddress: [tokenAddress],
  contractInterface: erc20Abi,
  eventSignatures: ["Transfer(address,address,uint256)"],
});
```

A full working setup is [eth-router.service.spec.ts](src/eth-router.service.spec.ts).

## Writing handlers

- An event comes once per registered entry that has its address and its signature; one address may sit in several entries (a token and its `OWNABLE` entry).
- A handler may call `updateRegistry` for a contract it learns about (a factory's `Deployed` event). The listener then reads the current range again for that contract, so its events from the same range are delivered, once. They come after the range's other events, so the order holds per contract, not across contracts: a log of the new contract may arrive after a later block's log of another one.
- A handler may also call `getPastEvents` itself. That call does not wait for the handlers of its events: they run after the current handler, one at a time. Its events come in addition to the listener's own, so re-reading a new contract's range from a handler delivers those events twice; with the above, there is no need to.
- Native coin transfers have no log and are not seen.
- The block event (`@EventPattern({ eventName: BLOCK_EVENT })`) comes after each range is done: its logs read and their handlers finished. A cycle that reads no range sends none. Its payload is wrapped like a log event, `ILogEvent<IBlockEvent>`: `{ name: BLOCK_EVENT, args: { blockNumber, processedBlockNumber } }`.

  ```ts
  @EventPattern({ eventName: BLOCK_EVENT })
  public block(@Payload() event: ILogEvent<IBlockEvent>) {
    return this.cursorService.save(event.args.processedBlockNumber);
  }
  ```

- To resume after a restart, save `getLastProcessedBlock()` (or the block event's `processedBlockNumber`) and start from it + 1: it never names a block whose logs are not handled yet.
- Each event is delivered once; a handler that rejects is logged and skipped. The context (`Log`) has `transactionHash` and `logIndex` to deduplicate if a handler needs to.
- How the cursor moves and what a failure does: [docs/event-routing.md](docs/event-routing.md), "Cursor and failures". A rejected handler does **not** stop the cursor, as in `@ethberry/nestjs-router-solana` and `@ethberry/nestjs-router-ton`.

## Transport

The package's clients (`ETH_CLIENT`, `ETH_WALLET`) run on `ethTransport()`; build any other client on it too. It never asks the node `eth_fillTransaction`, which some nodes (Cosmos EVM) answer from a wrong state; viem then fills nonce, gas and fees through the plain RPC methods.

```ts
import { createPublicClient } from "viem";
import { ethTransport } from "@ethberry/nestjs-router-eth";

const archive = createPublicClient({ chain, transport: ethTransport(archiveRpcUrl) });
```

## Tron

The router reads Tron through the node's Ethereum JSON-RPC: `RPC_URL=<node>/jsonrpc`, `CHAIN_ID` as `eth_chainId` answers, `latency` the blocks to solidification (19 on mainnet), `chunkSize` at most 5000. Register addresses as 20-byte hex without the `41` prefix. Sending needs Tron's native API: the JSON-RPC has no `eth_sendRawTransaction`. Details: [docs/tron.md](docs/tron.md).

## Development

```sh
docker compose up -d
npm t
```
