import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ethAccountProvider } from "./account.js";
import { chainProvider } from "./chain.js";
import { ethWalletProvider } from "./wallet.js";

// the first Besu test account (https://besu.hyperledger.org/private-networks/reference/accounts-for-testing)
const PRIVATE_KEY = "0x8f2a55949038a9610f50fb23b5883af3b4ecb3c3bb792cbcefbd1542c692be63";
const ADDRESS = "0xFE3B557E8Fb62b89F4916B721be55cEb828dBd73";

describe("ethWalletProvider", function () {
  // ConfigService also reads process.env: the shell of a run must not supply what a test leaves out
  beforeEach(function () {
    vi.stubEnv("PRIVATE_KEY", undefined);
  });

  afterEach(function () {
    vi.unstubAllEnvs();
  });

  it("sends as the account of PRIVATE_KEY on the chain of RPC_URL and CHAIN_ID", function () {
    const configService = new ConfigService({ PRIVATE_KEY, RPC_URL: "http://node.test:8545/", CHAIN_ID: "10000" });

    const wallet = ethWalletProvider.useFactory(
      ethAccountProvider.useFactory(configService),
      chainProvider.useFactory(configService),
    );

    expect(wallet.account.address).toEqual(ADDRESS);
    expect(wallet.chain.id).toEqual(10000);
  });

  it("has no account when PRIVATE_KEY is not set", function () {
    const build = () => ethAccountProvider.useFactory(new ConfigService({}));

    expect(build).toThrow("PRIVATE_KEY");
  });
});
