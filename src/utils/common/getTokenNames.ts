/**
 * Get the native and wrapped token names for a given chain ID
 * @param chainId The chain ID
 * @returns Object with native and wrapped token names
 */
export const getTokenNames = (chainId: number) => {
    switch (chainId) {
        case 5115: // Citrea Testnet
            return {
                native: "CBTC",
                wrapped: "WCBTC",
            };
        case 1: // Ethereum Mainnet
        case 10: // Optimism
        case 42161: // Arbitrum
        case 8453: // Base
        case 11155111: // Sepolia
        case 84532: // Base Sepolia
        default:
            return {
                native: "ETH",
                wrapped: "WETH",
            };
    }
};

/**
 * Get the native token name for a given chain ID
 * @param chainId The chain ID
 * @returns The native token name
 */
export const getNativeTokenName = (chainId: number): string => {
    return getTokenNames(chainId).native;
};

/**
 * Get the wrapped token name for a given chain ID
 * @param chainId The chain ID
 * @returns The wrapped token name
 */
export const getWrappedTokenName = (chainId: number): string => {
    return getTokenNames(chainId).wrapped;
};
