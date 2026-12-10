import type { Abi } from "viem";

export interface IContractOptions {
  contractType: string;
  contractAddress: string[];
  contractInterface: Abi;
  eventSignatures: string[];
}
