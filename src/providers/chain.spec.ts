import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chainProvider } from "./chain.js";

describe("chainProvider", function () {
  // ConfigService also reads process.env: the shell of a run must not supply what a test leaves out
  beforeEach(function () {
    vi.stubEnv("RPC_URL", undefined);
    vi.stubEnv("CHAIN_ID", undefined);
  });

  afterEach(function () {
    vi.unstubAllEnvs();
  });

  it("builds the chain from RPC_URL and CHAIN_ID", function () {
    const chain = chainProvider.useFactory(new ConfigService({ RPC_URL: "http://node.test:8545/", CHAIN_ID: "10000" }));

    expect(chain.id).toEqual(10000);
    expect(chain.rpcUrls.default.http).toEqual(["http://node.test:8545/"]);
  });

  // a missing value must not turn into mainnet (chain id 1) or a localhost node
  it.each([
    ["CHAIN_ID", { RPC_URL: "http://node.test:8545/" }],
    ["RPC_URL", { CHAIN_ID: "10000" }],
  ])("fails when %s is not set", function (_missing, env) {
    const build = () => chainProvider.useFactory(new ConfigService(env));

    expect(build).toThrow();
  });
});
