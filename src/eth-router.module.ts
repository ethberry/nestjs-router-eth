import { Logger, Module, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import type { PublicClient } from "viem";
import { createPublicClient, http } from "viem";

import { createChain } from "./utils/create-chain";
import type { IEthRouterModuleOptions } from "./interfaces";
import { EthRouterService } from "./eth-router.service";
import { ETH_CLIENT } from "./eth-router.constants";
import { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } from "./eth-router.module-definition";

// The router's own client, on the node of its options; not exported, so it never meets an app's ETH_CLIENT
const routerClientProvider = {
  provide: ETH_CLIENT,
  inject: [MODULE_OPTIONS_TOKEN],
  useFactory: ({ rpcUrl, chainId }: IEthRouterModuleOptions): PublicClient => {
    return createPublicClient({ chain: createChain(rpcUrl, chainId), transport: http() });
  },
};

@Module({
  imports: [DiscoveryModule, ScheduleModule.forRoot()],
  providers: [routerClientProvider, Logger, EthRouterService],
  exports: [EthRouterService],
})
export class EthRouterModule extends ConfigurableModuleClass implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly ethRouterService: EthRouterService) {
    super();
  }

  public onModuleInit(): void {
    return this.ethRouterService.init();
  }

  public onModuleDestroy(): void {
    return this.ethRouterService.destroy();
  }
}
