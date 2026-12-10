import { ConfigService } from "@nestjs/config";
import { privateKeyToAccount } from "viem/accounts";
import { Hash } from "viem";

import { ETH_ACCOUNT } from "../eth-router.constants.js";

export const ethAccountProvider = {
  provide: ETH_ACCOUNT,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => {
    const privateKey = configService.getOrThrow<Hash>("PRIVATE_KEY");
    return privateKeyToAccount(privateKey);
  },
};
