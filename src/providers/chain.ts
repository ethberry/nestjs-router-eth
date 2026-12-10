import { ConfigService } from "@nestjs/config";
import { defineChain, type Chain } from "viem";

export const CHAIN_PROVIDER = Symbol("CHAIN_PROVIDER");

export const chainProvider = {
  provide: CHAIN_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService): Chain => {
    const rpcUrl = configService.getOrThrow<string>("RPC_URL");
    const chainId = configService.getOrThrow<string>("CHAIN_ID");

    return defineChain({
      id: Number(chainId),
      name: "Besu",
      nativeCurrency: {
        name: "Besu",
        symbol: "BESU",
        decimals: 18,
      },
      rpcUrls: {
        default: {
          http: [rpcUrl],
        },
      },
    });
  },
};
