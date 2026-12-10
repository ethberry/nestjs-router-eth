import { createPublicClient, custom, hexToBigInt } from "viem";
import type { Hex } from "viem";
import { describe, expect, it } from "vitest";

import { getPastEvents } from "./get-past-events.js";

// Chunked reading: consecutive, non-overlapping inclusive ranges of at most `chunkSize` blocks, the last one ending at
// `toBlock`. The client's transport records the range of each eth_getLogs and answers with no logs, so the ranges do
// not depend on how many blocks the local chain has.

interface IGetLogsFilter {
  fromBlock: Hex;
  toBlock: Hex;
}

const recordingClient = () => {
  const ranges: Array<[bigint, bigint]> = [];
  const client = createPublicClient({
    transport: custom({
      request: ({ method, params }: { method: string; params: [IGetLogsFilter] }) => {
        if (method !== "eth_getLogs") {
          throw new Error(`Unexpected ${method}`);
        }
        ranges.push([hexToBigInt(params[0].fromBlock), hexToBigInt(params[0].toBlock)]);
        return Promise.resolve([]);
      },
    }),
  });
  return { client, ranges };
};

describe("getPastEvents", function () {
  it.each([
    [1n, [[0n, 0n]]],
    [200n, [[0n, 199n]]],
    [
      399n,
      [
        [0n, 199n],
        [200n, 398n],
      ],
    ],
    [
      400n,
      [
        [0n, 199n],
        [200n, 399n],
      ],
    ],
    [
      401n,
      [
        [0n, 199n],
        [200n, 399n],
        [400n, 400n],
      ],
    ],
  ])("requests each of %s blocks once, at most 200 per request", async function (blocks, expected) {
    const { client, ranges } = recordingClient();

    await getPastEvents(client, [], ["Transfer(address,address,uint256)"], 0n, blocks - 1n, 200);

    expect(ranges).toEqual(expected);
  });

  it("requests the whole range at once without chunkSize", async function () {
    const { client, ranges } = recordingClient();

    await getPastEvents(client, [], ["Transfer(address,address,uint256)"], 0n, 399n);

    expect(ranges).toEqual([[0n, 399n]]);
  });
});
