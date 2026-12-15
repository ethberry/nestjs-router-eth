import { ConfigurableModuleBuilder } from "@nestjs/common";

import { IEthRouterModuleOptions } from "./interfaces/index.js";

export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN, OPTIONS_TYPE, ASYNC_OPTIONS_TYPE } =
  new ConfigurableModuleBuilder<IEthRouterModuleOptions>().setClassMethodName("forRoot").build();
