import { Logger, Module, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import type { DynamicModule } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import type { PublicClient } from "viem";
import { createPublicClient } from "viem";

import { ethTransport } from "./providers/transport.js";
import { createChain } from "./utils/create-chain.js";
import type { IEthRouterModuleOptions } from "./interfaces/index.js";
import { EthRouterService } from "./eth-router.service.js";
import { ETH_CLIENT } from "./eth-router.constants.js";
import {
  ASYNC_OPTIONS_TYPE,
  ConfigurableModuleClass,
  MODULE_OPTIONS_TOKEN,
  OPTIONS_TYPE,
} from "./eth-router.module-definition.js";

// The router's own client, on the node of its options; not exported, so it never meets an app's ETH_CLIENT
const routerClientProvider = {
  provide: ETH_CLIENT,
  inject: [MODULE_OPTIONS_TOKEN],
  useFactory: ({ rpcUrl, chainId }: IEthRouterModuleOptions): PublicClient => {
    return createPublicClient({ chain: createChain(rpcUrl, chainId), transport: ethTransport() });
  },
};

// The options of forRoot / forRootAsync: global, so the one router core finds them from any module. Not through the
// builder's setExtras, which would copy the options: the router moves its cursor (fromBlock) in the object it was given.
@Module({})
class EthRouterOptionsModule extends ConfigurableModuleClass {}

const globalOptions = (definition: DynamicModule): DynamicModule => ({
  ...definition,
  global: true,
  exports: [MODULE_OPTIONS_TOKEN],
});

// The one router of the app: its client, service, block listener and registry. A static module, so every import of
// it, from forRoot and from each forFeature, is the same instance.
@Module({
  imports: [DiscoveryModule, ScheduleModule.forRoot()],
  providers: [routerClientProvider, Logger, EthRouterService],
  exports: [EthRouterService],
})
class EthRouterCoreModule implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly ethRouterService: EthRouterService) {}

  public onModuleInit(): void {
    return this.ethRouterService.init();
  }

  public onModuleDestroy(): void {
    return this.ethRouterService.destroy();
  }
}

// forRoot / forRootAsync once in the app's root module; forFeature in each module that injects EthRouterService
@Module({})
export class EthRouterModule {
  public static forRoot(options: typeof OPTIONS_TYPE): DynamicModule {
    return {
      module: EthRouterModule,
      imports: [globalOptions(EthRouterOptionsModule.forRoot(options)), EthRouterCoreModule],
      exports: [EthRouterCoreModule],
    };
  }

  public static forRootAsync(options: typeof ASYNC_OPTIONS_TYPE): DynamicModule {
    return {
      module: EthRouterModule,
      imports: [globalOptions(EthRouterOptionsModule.forRootAsync(options)), EthRouterCoreModule],
      exports: [EthRouterCoreModule],
    };
  }

  public static forFeature(): DynamicModule {
    return {
      module: EthRouterModule,
      imports: [EthRouterCoreModule],
      exports: [EthRouterCoreModule],
    };
  }
}
