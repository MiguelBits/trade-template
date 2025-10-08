import { Token } from "@cryptoalgebra/satsuma-sdk";
import { DEFAULT_CHAIN_ID } from "./default-chain-id";
import { WETH } from "./addresses";

// Wrapped native token for each chain
export const WRAPPED: { [chainId: number]: Token } = {
    // Base
    8453: new Token(8453, WETH, 18, "WETH", "Wrapped Ether"),
    // Citrea Testnet
    5115: new Token(5115, WETH, 18, "WCBTC", "Wrapped CBTC"),
};

// Export default wrapped token for current chain
export const WRAPPED_NATIVE = WRAPPED[DEFAULT_CHAIN_ID];
