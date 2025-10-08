import { isTestnet } from "@/constants/enviroment";
import { Address } from "viem";

/**
 * Returns the explorer URL for a transaction, address, or token based on the current chain
 * @param type The type of URL to generate (tx, address, token)
 * @param hash The hash or address to link to
 * @returns The explorer URL
 */
export function getExplorerUrl(type: "tx" | "address" | "token", hash: Address | string): string {
    // Base Sepolia explorer for testnet
    if (isTestnet) {
        // Primary explorer
        const primaryUrl = `https://explorer.testnet.citrea.xyz/${type}/${hash}`;

        // Fallback explorers if the primary is down
        // Blockscout is a good alternative explorer for Base Sepolia
        const fallbackUrl = `https://explorer.testnet.citrea.xyz/${type}/${hash}`;

        // We'll return the primary URL, but the UI can handle fallbacks if needed
        return primaryUrl;
    }

    // Base mainnet explorer for production
    const primaryUrl = `https://explorer.citrea.xyz/${type}/${hash}`;

    // Fallback explorers for mainnet
    const fallbackUrl = `https://explorer.citrea.xyz/${type}/${hash}`;

    return primaryUrl;
}

/**
 * Returns a fallback explorer URL if the primary one is down
 * @param type The type of URL to generate (tx, address, token)
 * @param hash The hash or address to link to
 * @returns The fallback explorer URL
 */
export function getFallbackExplorerUrl(type: "tx" | "address" | "token", hash: Address | string): string {
    if (isTestnet) {
        return `https://base-sepolia.blockscout.com/${type}/${hash}`;
    }

    return `https://base.blockscout.com/${type}/${hash}`;
}
