import { useCallback, useMemo, useState, useEffect } from "react";
import { usePublicClient } from "wagmi";
import { Address, formatUnits } from "viem";
import { erc20Abi } from "viem";

interface TokenInfo {
    symbol: string;
    name: string;
    decimals: number;
}

interface UseTokenInfoReturn {
    tokenInfo: TokenInfo | null;
    isLoading: boolean;
    error: string | null;
}

// Cache for token info to avoid repeated calls
const tokenInfoCache = new Map<string, TokenInfo>();

export function useTokenInfo(tokenAddress: Address | undefined): UseTokenInfoReturn {
    const publicClient = usePublicClient();
    const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTokenInfo = useCallback(
        async (address: Address) => {
            // Check cache first
            const cacheKey = address.toLowerCase();
            if (tokenInfoCache.has(cacheKey)) {
                return tokenInfoCache.get(cacheKey)!;
            }

            if (!publicClient) {
                throw new Error("Public client not available");
            }

            try {
                const [symbol, name, decimals] = await Promise.all([
                    publicClient.readContract({
                        address,
                        abi: erc20Abi,
                        functionName: "symbol",
                    }) as Promise<string>,
                    publicClient.readContract({
                        address,
                        abi: erc20Abi,
                        functionName: "name",
                    }) as Promise<string>,
                    publicClient.readContract({
                        address,
                        abi: erc20Abi,
                        functionName: "decimals",
                    }) as Promise<number>,
                ]);

                const info: TokenInfo = {
                    symbol,
                    name,
                    decimals,
                };

                // Cache the result
                tokenInfoCache.set(cacheKey, info);
                return info;
            } catch (err) {
                console.warn(`Failed to fetch token info for ${address}:`, err);
                // Return fallback info
                const fallbackInfo: TokenInfo = {
                    symbol: `${address.slice(0, 6)}...${address.slice(-4)}`,
                    name: "Unknown Token",
                    decimals: 18,
                };
                tokenInfoCache.set(cacheKey, fallbackInfo);
                return fallbackInfo;
            }
        },
        [publicClient],
    );

    useEffect(() => {
        if (!tokenAddress) {
            setTokenInfo(null);
            setIsLoading(false);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        fetchTokenInfo(tokenAddress)
            .then((info) => {
                setTokenInfo(info);
                setIsLoading(false);
            })
            .catch((err) => {
                setError(err.message);
                setIsLoading(false);
            });
    }, [tokenAddress, fetchTokenInfo]);

    return {
        tokenInfo,
        isLoading,
        error,
    };
}

// Hook for fetching multiple token infos at once
export function useMultipleTokenInfos(tokenAddresses: Address[]): {
    tokenInfos: Map<Address, TokenInfo>;
    isLoading: boolean;
    error: string | null;
} {
    const publicClient = usePublicClient();
    const [tokenInfos, setTokenInfos] = useState<Map<Address, TokenInfo>>(new Map());
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMultipleTokenInfos = useCallback(
        async (addresses: Address[]) => {
            if (!publicClient || addresses.length === 0) {
                return new Map();
            }

            setIsLoading(true);
            setError(null);

            try {
                const results = await Promise.all(
                    addresses.map(async (address) => {
                        const cacheKey = address.toLowerCase();
                        if (tokenInfoCache.has(cacheKey)) {
                            return { address, info: tokenInfoCache.get(cacheKey)! };
                        }

                        try {
                            const [symbol, name, decimals] = await Promise.all([
                                publicClient.readContract({
                                    address,
                                    abi: erc20Abi,
                                    functionName: "symbol",
                                }) as Promise<string>,
                                publicClient.readContract({
                                    address,
                                    abi: erc20Abi,
                                    functionName: "name",
                                }) as Promise<string>,
                                publicClient.readContract({
                                    address,
                                    abi: erc20Abi,
                                    functionName: "decimals",
                                }) as Promise<number>,
                            ]);

                            const info: TokenInfo = { symbol, name, decimals };
                            tokenInfoCache.set(cacheKey, info);
                            return { address, info };
                        } catch (err) {
                            console.warn(`Failed to fetch token info for ${address}:`, err);
                            const fallbackInfo: TokenInfo = {
                                symbol: `${address.slice(0, 6)}...${address.slice(-4)}`,
                                name: "Unknown Token",
                                decimals: 18,
                            };
                            tokenInfoCache.set(cacheKey, fallbackInfo);
                            return { address, info: fallbackInfo };
                        }
                    }),
                );

                const newTokenInfos = new Map(results.map(({ address, info }) => [address, info]));
                setTokenInfos(newTokenInfos);
                setIsLoading(false);
                return newTokenInfos;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Failed to fetch token infos");
                setIsLoading(false);
                return new Map();
            }
        },
        [publicClient],
    );

    useEffect(() => {
        fetchMultipleTokenInfos(tokenAddresses);
    }, [tokenAddresses, fetchMultipleTokenInfos]);

    return {
        tokenInfos,
        isLoading,
        error,
    };
}

// Hook for fetching token balances from gauge contracts
export function useGaugeTokenBalances(
    gaugeAddress: Address | undefined,
    tokenAddresses: Address[],
): {
    tokenBalances: Map<Address, { balance: string; formattedBalance: string }>;
    isLoading: boolean;
    error: string | null;
} {
    const publicClient = usePublicClient();
    const [tokenBalances, setTokenBalances] = useState<Map<Address, { balance: string; formattedBalance: string }>>(new Map());
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTokenBalances = useCallback(
        async (gauge: Address, tokens: Address[]) => {
            if (!publicClient || tokens.length === 0) {
                console.log(`[useGaugeTokenBalances] No publicClient or no tokens to fetch for gauge ${gauge}`);
                return new Map();
            }

            console.log(`[useGaugeTokenBalances] Fetching balances for ${tokens.length} tokens in gauge ${gauge}`);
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

                            // Get balance of the gauge contract
                            const balance = (await publicClient.readContract({
                                address: tokenAddress,
                                abi: erc20Abi,
                                functionName: "balanceOf",
                                args: [gauge],
                            })) as bigint;

                            // Format the balance
                            const formattedBalance = formatUnits(balance, decimals);

                            console.log(
                                `[useGaugeTokenBalances] Token ${tokenAddress} in gauge ${gauge}: balance=${balance.toString()}, formatted=${formattedBalance}`,
                            );

                            return {
                                address: tokenAddress,
                                balance: balance.toString(),
                                formattedBalance,
                            };
                        } catch (err) {
                            console.warn(`Failed to fetch balance for token ${tokenAddress} in gauge ${gauge}:`, err);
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
                setError(err instanceof Error ? err.message : "Failed to fetch token balances");
                setIsLoading(false);
                return new Map();
            }
        },
        [publicClient],
    );

    useEffect(() => {
        if (gaugeAddress && tokenAddresses.length > 0) {
            fetchTokenBalances(gaugeAddress, tokenAddresses);
        } else {
            setTokenBalances(new Map());
            setIsLoading(false);
        }
    }, [gaugeAddress, tokenAddresses, fetchTokenBalances]);

    return {
        tokenBalances,
        isLoading,
        error,
    };
}
