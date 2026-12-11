import { defineChain, type Chain } from "viem";

// The chain of a node by its URL and chain id: the router's own client and the app's CHAIN_PROVIDER
export const createChain = (rpcUrl: string, chainId: number): Chain => {
  return defineChain({
    id: chainId,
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
};
