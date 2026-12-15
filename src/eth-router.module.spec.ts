import { Injectable, Module } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { CronExpression, SchedulerRegistry } from "@nestjs/schedule";
import { parseAbi } from "viem";
import { afterEach, describe, expect, it } from "vitest";

import type { IEthRouterModuleOptions } from "./interfaces/index.js";
import { EthRouterModule } from "./eth-router.module.js";
import { EthRouterService } from "./eth-router.service.js";

// forRoot / forRootAsync once, forFeature in many modules: still one router (one service, one block listener, one
// registry). No chain: nothing here reads a block.

const options: IEthRouterModuleOptions = {
  // the client is never asked: the cron job is not run
  rpcUrl: "http://localhost:8545",
  chainId: 10000,
  fromBlock: 1n,
  latency: 0n,
  debug: false,
  cron: CronExpression.EVERY_HOUR,
};

const contract = {
  contractType: "TOKEN",
  contractAddress: ["0x000000000000000000000000000000000000000a" as const],
  contractInterface: parseAbi(["event Transfer(address indexed from, address indexed to, uint256 value)"]),
  eventSignatures: ["Transfer(address,address,uint256)"],
};

@Injectable()
class FirstFeatureService {
  constructor(public readonly ethRouterService: EthRouterService) {}
}

@Module({ imports: [EthRouterModule.forFeature()], providers: [FirstFeatureService] })
class FirstFeatureModule {}

@Injectable()
class SecondFeatureService {
  constructor(public readonly ethRouterService: EthRouterService) {}
}

@Module({ imports: [EthRouterModule.forFeature()], providers: [SecondFeatureService] })
class SecondFeatureModule {}

async function createApp(root: DynamicModule): Promise<TestingModule> {
  const moduleRef = await Test.createTestingModule({
    imports: [root, FirstFeatureModule, SecondFeatureModule],
  }).compile();
  await moduleRef.init();
  return moduleRef;
}

describe("EthRouterModule", function () {
  const modules: TestingModule[] = [];

  afterEach(async function () {
    await Promise.all(modules.splice(0).map(moduleRef => moduleRef.close()));
  });

  it.each([
    ["forRoot", () => EthRouterModule.forRoot(options)],
    ["forRootAsync", () => EthRouterModule.forRootAsync({ useFactory: () => options })],
  ])("%s with forFeature in two modules makes one router", async function (_, root) {
    const moduleRef = await createApp(root());
    modules.push(moduleRef);
    const first = moduleRef.get(FirstFeatureService).ethRouterService;
    const second = moduleRef.get(SecondFeatureService).ethRouterService;

    first.updateRegistry(contract);

    expect(second).toBe(first);
    expect(second.getRegistry()).toEqual([contract]);
    expect(moduleRef.get(SchedulerRegistry).getCronJobs().size).toEqual(1);
  });
});
