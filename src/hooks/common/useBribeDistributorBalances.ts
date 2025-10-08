import { useState, useEffect, useCallback } from "react";
import { usePublicClient, useReadContract } from "wagmi";
import { Address, formatUnits } from "viem";
import { erc20Abi } from "viem";
import { VOTER } from "@/constants/addresses";
import { voterABI } from "@/abis";
import { ichiBribeDistributorABI } from "@/abis/ichiBribeDistributorABI";

// Hook for fetching token balances from bribe distributor contracts
export function useBribeDistributorBalances(
    gaugeAddress: Address | undefined,
    tokenAddresses: Address[],
): {
    tokenBalances: Map<Address, { balance: string; formattedBalance: string }>;
    isLoading: boolean;
    error: string | null;
    bribeDistributorAddress: Address | null;
} {
    const publicClient = usePublicClient();
    const [tokenBalances, setTokenBalances] = useState<Map<Address, { balance: string; formattedBalance: string }>>(new Map());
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

    const fetchBribeDistributorBalances = useCallback(
        async (distributor: Address, tokens: Address[]) => {
            if (!publicClient || tokens.length === 0) {
                console.log(`[useBribeDistributorBalances] No publicClient or no tokens to fetch for distributor ${distributor}`);
                return new Map();
            }

            console.log(`[useBribeDistributorBalances] Fetching balances for ${tokens.length} tokens in bribe distributor ${distributor}`);
            setIsLoading(true);
            setError(null);

            try {
                const results = await Promise.all(
                    tokens.map(async (tokenAddress) => {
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

                            console.log(
                                `[useBribeDistributorBalances] Token ${tokenAddress} in bribe distributor ${distributor}: balance=${balance.toString()}, formatted=${formattedBalance}`,
                            );

                            return {
                                address: tokenAddress,
                                balance: balance.toString(),
                                formattedBalance,
                            };
                        } catch (err) {
                            console.warn(`Failed to fetch balance for token ${tokenAddress} in bribe distributor ${distributor}:`, err);
                            return {
                                address: tokenAddress,
                                balance: "0",
                                formattedBalance: "0",
                            };
                        }
                    }),
                );

                const newTokenBalances = new Map(results.map(({ address, balance, formattedBalance }) => [address, { balance, formattedBalance }]));
                setTokenBalances(newTokenBalances);
                setIsLoading(false);
                return newTokenBalances;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to fetch bribe distributor token balances");
                setIsLoading(false);
                return new Map();
            }
        },
        [publicClient],
    );

    useEffect(() => {
        if (gaugeAddress && bribeDistributorAddress && tokenAddresses.length > 0) {
            // Only fetch if we have a valid bribe distributor address (not zero address)
            if (bribeDistributorAddress !== "0x0000000000000000000000000000000000000000") {
                fetchBribeDistributorBalances(bribeDistributorAddress as Address, tokenAddresses);
            } else {
                // No bribe distributor for this gauge
                setTokenBalances(new Map());
                setIsLoading(false);
            }
        } else {
            setTokenBalances(new Map());
            setIsLoading(false);
        }
    }, [gaugeAddress, bribeDistributorAddress, tokenAddresses, fetchBribeDistributorBalances]);

    return {
        tokenBalances,
        isLoading,
        error,
        bribeDistributorAddress: bribeDistributorAddress as Address | null,
    };
}
