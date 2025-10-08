import { useState, useEffect, useCallback } from "react";
import { usePublicClient, useReadContract } from "wagmi";
import { Address, formatUnits } from "viem";
import { erc20Abi } from "viem";
import { VOTER, NUSD_TOKEN_SEPOLIA, ZNT_TOKEN_SEPOLIA, TFY_SEPOLIA } from "@/constants/addresses";
import { voterABI } from "@/abis";

// Supported bribe tokens
export const SUPPORTED_BRIBE_TOKENS = {
    NUSD: NUSD_TOKEN_SEPOLIA,
    ZNT: ZNT_TOKEN_SEPOLIA,
    SUMA: TFY_SEPOLIA, // Using TFY as SUMA token
} as const;

export type SupportedBribeToken = keyof typeof SUPPORTED_BRIBE_TOKENS;

export interface BribeTokenBalance {
    token: SupportedBribeToken;
    address: Address;
    symbol: string;
    balance: string;
    formattedBalance: string;
    hasBalance: boolean;
}

export function useMultiTokenBribeBalances(gaugeAddress: Address | undefined): {
    bribeBalances: BribeTokenBalance[];
    isLoading: boolean;
    error: string | null;
    bribeDistributorAddress: Address | null;
} {
    const publicClient = usePublicClient();
    const [bribeBalances, setBribeBalances] = useState<BribeTokenBalance[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Get the bribe distributor address for the gauge
    const { data: bribeDistributorAddress } = useReadContract({
        address: VOTER,
        abi: voterABI,
        functionName: "bribeDistributorForGauge",
        args: gaugeAddress ? [gaugeAddress] : undefined,
        query: {
            enabled: !!gaugeAddress,
        },
    });

    const fetchMultiTokenBribeBalances = useCallback(
        async (distributor: Address) => {
            if (!publicClient) {
                console.log(`[useMultiTokenBribeBalances] No publicClient for distributor ${distributor}`);
                return [];
            }

            console.log(`[useMultiTokenBribeBalances] Fetching balances for supported bribe tokens in distributor ${distributor}`);
            setIsLoading(true);
            setError(null);

            try {
                const results = await Promise.all(
                    Object.entries(SUPPORTED_BRIBE_TOKENS).map(async ([tokenSymbol, tokenAddress]) => {
                        try {
                            // Get token decimals first
                            const decimals = (await publicClient.readContract({
                                address: tokenAddress,
                                abi: erc20Abi,
                                functionName: "decimals",
                            })) as number;

                            // Get balance of the bribe distributor contract
                            const balance = (await publicClient.readContract({
                                address: tokenAddress,
                                abi: erc20Abi,
                                functionName: "balanceOf",
                                args: [distributor],
                            })) as bigint;

                            // Format the balance
                            const formattedBalance = formatUnits(balance, decimals);
                            const hasBalance = balance > 0n;

                            console.log(
                                `[useMultiTokenBribeBalances] ${tokenSymbol} in bribe distributor ${distributor}: balance=${balance.toString()}, formatted=${formattedBalance}, hasBalance=${hasBalance}`,
                            );

                            return {
                                token: tokenSymbol as SupportedBribeToken,
                                address: tokenAddress,
                                symbol: tokenSymbol,
                                balance: balance.toString(),
                                formattedBalance,
                                hasBalance,
                            };
                        } catch (err) {
                            console.warn(`Failed to fetch balance for ${tokenSymbol} in bribe distributor ${distributor}:`, err);
                            return {
                                token: tokenSymbol as SupportedBribeToken,
                                address: tokenAddress,
                                symbol: tokenSymbol,
                                balance: "0",
                                formattedBalance: "0",
                                hasBalance: false,
                            };
                        }
                    }),
                );

                setBribeBalances(results);
                setIsLoading(false);
                return results;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to fetch multi-token bribe balances");
                setIsLoading(false);
                return [];
            }
        },
        [publicClient],
    );

    useEffect(() => {
        if (gaugeAddress && bribeDistributorAddress) {
            // Only fetch if we have a valid bribe distributor address (not zero address)
            if (bribeDistributorAddress !== "0x0000000000000000000000000000000000000000") {
                fetchMultiTokenBribeBalances(bribeDistributorAddress as Address);
            } else {
                // No bribe distributor for this gauge
                setBribeBalances([]);
                setIsLoading(false);
            }
        } else {
            setBribeBalances([]);
            setIsLoading(false);
        }
    }, [gaugeAddress, bribeDistributorAddress, fetchMultiTokenBribeBalances]);

    return {
        bribeBalances,
        isLoading,
        error,
        bribeDistributorAddress: bribeDistributorAddress as Address | null,
    };
}
