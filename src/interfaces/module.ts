import { CronExpression } from "@nestjs/schedule";

export interface IEthRouterModuleOptions {
  // the node the router reads and its chain id
  rpcUrl: string;
  chainId: number;
  fromBlock: bigint;
  latency: bigint;
  debug: boolean;
  cron: CronExpression;
  chunkSize?: number;
}
