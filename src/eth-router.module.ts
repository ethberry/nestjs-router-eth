import { Logger, Module, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import type { PublicClient } from "viem";
import { createPublicClient } from "viem";

import { ethTransport } from "./providers/transport.js";
import { createChain } from "./utils/create-chain.js";
import type { IEthRouterModuleOptions } from "./interfaces/index.js";
import { EthRouterService } from "./eth-router.service.js";
import { ETH_CLIENT } from "./eth-router.constants.js";
import { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } from "./eth-router.module-definition.js";

// The router's own client, on the node of its options; not exported, so it never meets an app's ETH_CLIENT
const routerClientProvider = {
  provide: ETH_CLIENT,
  inject: [MODULE_OPTIONS_TOKEN],
  useFactory: ({ rpcUrl, chainId }: IEthRouterModuleOptions): PublicClient => {
    return createPublicClient({ chain: createChain(rpcUrl, chainId), transport: ethTransport() });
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
