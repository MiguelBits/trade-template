import { base } from "viem/chains";
import { isTestnet } from "./enviroment";

export const DEFAULT_CHAIN_ID = isTestnet ? 5115 : base.id;
export const DEFAULT_CHAIN_NAME = isTestnet ? "Citrea Localhost" : base.name;
export const DEFAULT_CHAIN_SLUG = isTestnet ? "citrea-localhost" : base.name.toLowerCase().replace(/ /g, "-");
export const DEFAULT_NATIVE_SYMBOL = isTestnet ? "CBTC" : base.nativeCurrency.symbol;
export const DEFAULT_NATIVE_NAME = isTestnet ? "CBTC" : base.nativeCurrency.name;
export const DEFAULT_EXPLORER_URL = isTestnet ? "http://127.0.0.1:8545" : base.blockExplorers.default.url;
