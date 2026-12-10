import type { Chain, PrivateKeyAccount, Transport, WalletClient } from "viem";
import { createWalletClient } from "viem";

import { ETH_ACCOUNT, ETH_WALLET } from "../eth-router.constants.js";
import { CHAIN_PROVIDER } from "./chain.js";
import { ethTransport } from "./transport.js";

// Sends transactions as the account of ETH_ACCOUNT on the chain of CHAIN_PROVIDER, over ethTransport() like the
// package's public client
export const ethWalletProvider = {
  provide: ETH_WALLET,
  inject: [ETH_ACCOUNT, CHAIN_PROVIDER],
  useFactory: (account: PrivateKeyAccount, chain: Chain): WalletClient<Transport, Chain, PrivateKeyAccount> => {
    return createWalletClient({ account, chain, transport: ethTransport() });
  },
};
