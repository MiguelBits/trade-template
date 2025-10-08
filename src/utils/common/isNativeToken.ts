import { Address, zeroAddress } from "viem";
import { WETH } from "@/constants/addresses";

// Addresses that represent the native token (ETH) or its wrapped form (WETH)
// Add other chain-specific WETH addresses if needed
const NATIVE_EQUIVALENT_ADDRESSES: { [chainId: number]: Address } = {
    1: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // Mainnet WETH
    10: "0x4200000000000000000000000000000000000006", // Optimism WETH
    137: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270", // Polygon WMATIC
    42161: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", // Arbitrum WETH
    8453: "0x4200000000000000000000000000000000000006", // Base WETH
    11155111: "0xfff9976782d46cc05630d1f6ebab18b2324d6b14", // Sepolia WETH (Example)
    84532: "0x4200000000000000000000000000000000000006", // Base Sepolia WETH
    5115: "0x8d0c9d1c17aE5e40ffF9bE350f57840E9E66Cd93", // Citrea Testnet WCBTC
};

/**
 * Checks if a given token address represents the native token (ETH) or WETH
 * for the current chain.
 * @param tokenAddress The token address to check.
 * @param chainId The current chain ID.
 * @returns True if the address is ETH (zeroAddress) or the chain's WETH address.
 */
export function isNativeToken(tokenAddress: Address | undefined, chainId?: number): boolean {
    if (!tokenAddress) return false;

    // Check if it's the zero address (representing native ETH in some contexts)
    if (tokenAddress.toLowerCase() === zeroAddress.toLowerCase()) {
        return true;
    }

    // Check if it matches the chain-specific WETH address
    if (chainId && NATIVE_EQUIVALENT_ADDRESSES[chainId]) {
        return tokenAddress.toLowerCase() === NATIVE_EQUIVALENT_ADDRESSES[chainId].toLowerCase();
    }

    // Fallback check against known WETH addresses if chainId is not provided or not in map
    return Object.values(NATIVE_EQUIVALENT_ADDRESSES).some((wethAddr) => tokenAddress.toLowerCase() === wethAddr.toLowerCase());
}
