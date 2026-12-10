import type { Log } from "viem";

export interface ILogEvent<T = any> {
  name: string;
  args: T;
}

// The context of a log handler (`@Ctx() log: ILogContext`): the log as viem reads it from a mined block
export type ILogContext = Log<bigint, number, false>;
