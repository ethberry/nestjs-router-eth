import { ConfigService } from "@nestjs/config";
import type { Chain } from "viem";

import { createChain } from "../utils/create-chain.js";

export const CHAIN_PROVIDER = Symbol("CHAIN_PROVIDER");

// The app's chain from RPC_URL and CHAIN_ID
export const chainProvider = {
  provide: CHAIN_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): Chain => {
    return createChain(
      configService.getOrThrow<string>("RPC_URL"),
      Number(configService.getOrThrow<string>("CHAIN_ID")),
    );
  },
};
