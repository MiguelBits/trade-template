import React, { useState, useEffect, useRef } from "react";
import { usePool, PoolState } from "@/hooks/pools/usePool";
import { usePositionAPR } from "@/hooks/positions/usePositionAPR";
import { usePositionFees } from "@/hooks/positions/usePositionFees";
import { tickToPrice, Position } from "@cryptoalgebra/satsuma-sdk";
import { Address } from "viem";
import { useNativePriceQuery, useSinglePoolQuery } from "@/graphql/generated/graphql";
import { formatAmount } from "@/utils/common/formatAmount";

// For proper typing of extended token/pool properties
interface ExtendedToken {
    derivedMatic?: string;
    [key: string]: any;
}

interface ExtendedPool {
    totalValueLockedUSD?: string;
    [key: string]: any;
}

interface PositionDetailsProps {
    poolAddress: Address;
    tokenId: string;
    tickLower: string | number;
    tickUpper: string | number;
    liquidity: string | number | bigint;
    loadingDelay?: number;
    onDataLoaded: (data: {
        range: string;
        value: string;
        valueNumber: number;
        apr: string;
        aprNumber: number;
        status: "In Range" | "Out of Range";
        fees?: string;
        feesNumber?: number;
    }) => void;
}

const PositionDetails: React.FC<PositionDetailsProps> = ({ poolAddress, tokenId, tickLower, tickUpper, liquidity, loadingDelay, onDataLoaded }) => {
    // Only log once on initial render to reduce console spam
    const hasLoggedRef = useRef(false);

    if (!hasLoggedRef.current) {
        console.log(`[POSITION DETAILS] Starting details load for position ${tokenId}, pool: ${poolAddress}`);
        hasLoggedRef.current = true;
    }

    // Track if component is mounted to prevent memory leaks
    const [isMounted, setIsMounted] = useState(true);

    // State to track timeout for loading state
    const [loadingTimeout, setLoadingTimeout] = useState<NodeJS.Timeout | null>(null);

    // Set a timer to ensure we provide data to the parent component no matter what
    const [fallbackSent, setFallbackSent] = useState(false);

    // Use a ref to track if data was sent to prevent multiple calls
    const dataSentRef = useRef(false);

    // Normalize the pool address to lowercase to fix case sensitivity issues
    const normalizedPoolAddress = poolAddress ? (poolAddress.toLowerCase() as Address) : poolAddress;

    // Get pool data
    const [poolState, pool] = usePool(normalizedPoolAddress);

    // Get detailed pool data from GraphQL
    const { data: poolData, error: poolDataError } = useSinglePoolQuery({
        variables: {
            poolId: normalizedPoolAddress as string,
        },
        skip: !normalizedPoolAddress || poolState !== PoolState.EXISTS || dataSentRef.current,
        // Reduce timeout to faster data loading
        fetchPolicy: "network-only",
    });

    // Get APR data
    const aprValue = usePositionAPR(normalizedPoolAddress, undefined, tokenId);

    // Reduce log frequency - just log once when APR value changes
    const prevAprRef = useRef<number | undefined>(undefined);
    useEffect(() => {
        if (aprValue !== prevAprRef.current) {
            console.log(`[POSITION DETAILS] Position ${tokenId} APR value: ${aprValue}`);
            prevAprRef.current = aprValue;
        }
    }, [aprValue, tokenId]);

    // Get fees data - only pass pool when it exists
    const { amount0, amount1 } = usePositionFees(poolState === PoolState.EXISTS && pool ? pool : undefined, Number(tokenId));

    // Get native token price for USD conversion
    const { data: nativePriceData } = useNativePriceQuery({
        fetchPolicy: "network-only",
    });
    const nativePrice = nativePriceData?.bundles[0]?.maticPriceUSD;

    // Log pool data loading status only on state changes
    const prevPoolStateRef = useRef<(typeof PoolState)[keyof typeof PoolState] | null>(null);
    useEffect(() => {
        if (prevPoolStateRef.current === poolState) return;

        if (poolState === PoolState.LOADING) {
            console.log(`[POSITION DETAILS] Position ${tokenId} pool is loading`);
        } else if (poolState === PoolState.EXISTS) {
            console.log(`[POSITION DETAILS] Position ${tokenId} pool exists`);
        } else if (poolState === PoolState.NOT_EXISTS) {
            console.log(`[POSITION DETAILS] Position ${tokenId} pool does not exist`);
        } else if (poolState === PoolState.INVALID) {
            console.log(`[POSITION DETAILS] Position ${tokenId} pool is invalid`);
        }

        prevPoolStateRef.current = poolState;
    }, [poolState, tokenId]);

    // Send data even if pool loading fails
    useEffect(() => {
        if (poolDataError && !fallbackSent && !dataSentRef.current) {
            console.log(`[POSITION DETAILS] Pool data query error for position ${tokenId}, sending fallback data`);

            onDataLoaded({
                range: "0\u00A0—\u00A0∞",
                value: "$0.00",
                valueNumber: 0,
                apr: "0.0%",
                aprNumber: 0,
                status: "Out of Range",
                fees: "$0.00",
                feesNumber: 0,
            });

            setFallbackSent(true);
            dataSentRef.current = true;
        }
    }, [poolDataError, tokenId, fallbackSent, onDataLoaded]);

    // Add more aggressive fallback for stalled data loading
    useEffect(() => {
        // If the pool is still loading after a timeout, force a fallback
        if (poolState === PoolState.LOADING) {
            const aggressiveTimeout = setTimeout(() => {
                console.log(`[POSITION DETAILS] Position ${tokenId} pool loading timed out, sending fallback`);
                if (!fallbackSent && !dataSentRef.current) {
                    onDataLoaded({
                        range: "0\u00A0—\u00A0∞",
                        value: "$0.00",
                        valueNumber: 0,
                        apr: "0.0%",
                        aprNumber: 0,
                        status: "Out of Range",
                        fees: "$0.00",
                        feesNumber: 0,
                    });
                    setFallbackSent(true);
                    dataSentRef.current = true;
                }
            }, 1500); // Reduce timeout from 2000ms to 1500ms

            return () => clearTimeout(aggressiveTimeout);
        }
    }, [poolState, tokenId, fallbackSent, onDataLoaded]);

    // Set up a timeout to provide fallback values if loading takes too long
    useEffect(() => {
        // Clear previous timeout if exists
        if (loadingTimeout) {
            clearTimeout(loadingTimeout);
        }

        // If fallback already sent, don't set another timeout
        if (fallbackSent || dataSentRef.current) return;

        // Set a new timeout
        const timeout = setTimeout(() => {
            // If we're still in loading state after timeout, provide default values
            if (!fallbackSent && !dataSentRef.current) {
                console.log(`[POSITION DETAILS] Fallback timeout triggered for position ${tokenId}`);
                onDataLoaded({
                    range: "0\u00A0—\u00A0∞",
                    value: "$0.00",
                    valueNumber: 0,
                    apr: "0.0%",
                    aprNumber: 0,
                    status: "Out of Range",
                    fees: "$0.00",
                    feesNumber: 0,
                });

                setFallbackSent(true);
                dataSentRef.current = true;
            }
        }, 1500); // Reduced timeout from 2000ms to 1500ms for faster display

        setLoadingTimeout(timeout);

        return () => {
            if (timeout) clearTimeout(timeout);
        };
    }, [normalizedPoolAddress, tokenId, fallbackSent, onDataLoaded, loadingTimeout]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            setIsMounted(false);
            if (loadingTimeout) {
                clearTimeout(loadingTimeout);
            }
        };
    }, [loadingTimeout]);

    // Process the data when it's available, with potential delay
    useEffect(() => {
        try {
            if (!isMounted || !normalizedPoolAddress || dataSentRef.current) return;

            // Add a delay to stagger loading (if specified)
            const delayTimer = setTimeout(() => {
                try {
                    // Only proceed if data hasn't been sent yet
                    if (dataSentRef.current) return;

                    console.log(`[POSITION DETAILS] Processing data for position ${tokenId}`);

                    // Default values in case of errors
                    let rangeValue = "0\u00A0—\u00A0∞";
                    let valueNumber = 0;
                    let isInRange = false;
                    let feesNumber = 0;

                    // Check if position is closed based on its liquidity
                    const isPositionClosed = (() => {
                        try {
                            return BigInt(liquidity.toString() || "0") === BigInt(0);
                        } catch (e) {
                            console.error(`[POSITION DETAILS] Error checking if position ${tokenId} is closed:`, e);
                            return liquidity === "0" || liquidity === 0;
                        }
                    })();

                    if (poolState === PoolState.EXISTS && pool) {
                        try {
                            // Clear the loading timeout as we have data
                            if (loadingTimeout) {
                                clearTimeout(loadingTimeout);
                                setLoadingTimeout(null);
                            }

                            // Create a Position instance like Pool/index.tsx does
                            const positionInstance = new Position({
                                pool: pool,
                                liquidity: liquidity.toString(),
                                tickLower: Number(tickLower),
                                tickUpper: Number(tickUpper),
                            });

                            try {
                                // Calculate price range similar to Pool/index.tsx
                                const lowerPrice = formatAmount(positionInstance.token0PriceLower.toFixed(6), 6);
                                const upperPrice = formatAmount(positionInstance.token0PriceUpper.toFixed(6), 6);

                                // Format range with EXACTLY the same format as Pool/index.tsx
                                rangeValue = `${lowerPrice}\u00A0—\u00A0${upperPrice}`;

                                console.log(`[POSITION DETAILS] Position ${tokenId} range calculated: ${rangeValue}`);
                            } catch (error) {
                                console.error(`[POSITION DETAILS] Error formatting price range for position ${tokenId}:`, error);
                                rangeValue = "0\u00A0—\u00A0∞"; // Fallback to default
                            }

                            // Check if position is in range using same method as Pool/index.tsx
                            const currentTick = pool.tickCurrent;
                            isInRange = !(currentTick < Number(tickLower) || currentTick > Number(tickUpper));

                            // Simplified tick logging - just log the result
                            console.log(`[POSITION DETAILS] Position ${tokenId} is ${isInRange ? "in range" : "out of range"}`);

                            // If position is closed, set value to 0 regardless of calculations
                            if (isPositionClosed) {
                                console.log(`[POSITION DETAILS] Position ${tokenId} is closed, setting value to 0`);
                                valueNumber = 0;
                                feesNumber = 0;
                            } else {
                                // Calculate the position USD value directly from the Position instance
                                if (poolData?.pool && nativePrice && positionInstance) {
                                    try {
                                        const poolGraphQL = poolData.pool;

                                        // Calculate value like Pool/index.tsx does
                                        const amount0USD =
                                            Number(positionInstance.amount0.toSignificant()) *
                                            (Number(poolGraphQL.token0.derivedMatic) * Number(nativePrice));
                                        const amount1USD =
                                            Number(positionInstance.amount1.toSignificant()) *
                                            (Number(poolGraphQL.token1.derivedMatic) * Number(nativePrice));

                                        valueNumber = amount0USD + amount1USD;

                                        // Ensure valueNumber is a reasonable number
                                        if (isNaN(valueNumber) || !isFinite(valueNumber)) {
                                            valueNumber = 0;
                                            console.log(
                                                `[POSITION DETAILS] Position ${tokenId} value calculation resulted in NaN or Infinity, setting to 0`,
                                            );
                                        } else {
                                            console.log(`[POSITION DETAILS] Position ${tokenId} value calculated: $${valueNumber.toFixed(2)}`);
                                        }
                                    } catch (error) {
                                        console.error(`[POSITION DETAILS] Error calculating position ${tokenId} value:`, error);
                                        valueNumber = 0;
                                    }
                                } else {
                                    console.log(`[POSITION DETAILS] Position ${tokenId} - missing data for value calculation`);
                                    valueNumber = 0;
                                }
                            }

                            // Calculate fees - only if position is not closed
                            if (!isPositionClosed && amount0 && amount1 && poolData?.pool) {
                                try {
                                    const fees0USD = amount0
                                        ? Number(amount0.toSignificant()) * (Number(poolData.pool.token0.derivedMatic) * Number(nativePrice || 0))
                                        : 0;
                                    const fees1USD = amount1
                                        ? Number(amount1.toSignificant()) * (Number(poolData.pool.token1.derivedMatic) * Number(nativePrice || 0))
                                        : 0;

                                    feesNumber = fees0USD + fees1USD;
                                    console.log(`[POSITION DETAILS] Position ${tokenId} fees calculated: $${feesNumber.toFixed(2)}`);
                                } catch (error) {
                                    console.error(`[POSITION DETAILS] Error calculating position ${tokenId} fees:`, error);
                                    feesNumber = 0;
                                }
                            } else {
                                feesNumber = 0;
                            }
                        } catch (error) {
                            console.error(`[POSITION DETAILS] Error processing position ${tokenId}:`, error);
                            // Use default values on error
                            rangeValue = "0\u00A0—\u00A0∞";
                            valueNumber = 0;
                            feesNumber = 0;
                            isInRange = false;
                        }
                    } else if (poolState === PoolState.NOT_EXISTS || poolState === PoolState.INVALID) {
                        console.log(`[POSITION DETAILS] Pool not available for position ${tokenId}, using default values`);
                        // Use default values when pool doesn't exist
                        rangeValue = "0\u00A0—\u00A0∞";
                        valueNumber = 0;
                        feesNumber = 0;
                        isInRange = false;
                    }

                    // Get APR
                    let aprPercent = "0.0%";
                    let aprNumber = 0;

                    if (typeof aprValue === "number" && !isNaN(aprValue)) {
                        aprNumber = aprValue;
                        aprPercent = `${aprValue.toFixed(1)}%`;
                        console.log(`[POSITION DETAILS] Using APR value from hook for position ${tokenId}: ${aprValue.toFixed(1)}%`);
                    } else {
                        console.log(`[POSITION DETAILS] No valid APR value for position ${tokenId}, using default`);
                    }

                    // Send processed data back to parent
                    if (isMounted && !fallbackSent && !dataSentRef.current) {
                        try {
                            // Format values
                            const formattedValue = formatCurrency(valueNumber || 0);
                            const formattedFees = formatCurrency(feesNumber || 0);

                            console.log(
                                `[POSITION DETAILS] Position ${tokenId} data ready: value=${formattedValue}, range=${rangeValue}, in-range=${isInRange}`,
                            );

                            // Mark data as sent to prevent multiple updates
                            dataSentRef.current = true;

                            // Ensure data is properly validated before sending to parent
                            onDataLoaded({
                                range: rangeValue || "0\u00A0—\u00A0∞",
                                value: formattedValue || "$0.00",
                                valueNumber: valueNumber || 0,
                                apr: aprPercent || "0.0%",
                                aprNumber: aprNumber || 0,
                                status: isInRange ? "In Range" : "Out of Range",
                                fees: formattedFees || "$0.00",
                                feesNumber: feesNumber || 0,
                            });

                            setFallbackSent(true); // Avoid sending multiple updates
                        } catch (error) {
                            console.error(`[POSITION DETAILS] Error sending data to parent for position ${tokenId}:`, error);
                            // Send fallback data on error
                            if (!fallbackSent && !dataSentRef.current) {
                                dataSentRef.current = true;
                                onDataLoaded({
                                    range: "0\u00A0—\u00A0∞",
                                    value: "$0.00",
                                    valueNumber: 0,
                                    apr: "0.0%",
                                    aprNumber: 0,
                                    status: "Out of Range",
                                    fees: "$0.00",
                                    feesNumber: 0,
                                });
                                setFallbackSent(true);
                            }
                        }
                    }
                } catch (error) {
                    console.error(`[POSITION DETAILS] Critical error processing position ${tokenId}:`, error);
                    // Attempt to send fallback data on critical error
                    if (isMounted && !fallbackSent && !dataSentRef.current) {
                        dataSentRef.current = true;
                        onDataLoaded({
                            range: "0\u00A0—\u00A0∞",
                            value: "$0.00",
                            valueNumber: 0,
                            apr: "0.0%",
                            aprNumber: 0,
                            status: "Out of Range",
                            fees: "$0.00",
                            feesNumber: 0,
                        });
                        setFallbackSent(true);
                    }
                }
            }, loadingDelay || 50);

            return () => {
                clearTimeout(delayTimer);
            };
        } catch (error) {
            console.error(`[POSITION DETAILS] Critical error in effect for position ${tokenId}:`, error);
        }
    }, [isMounted, normalizedPoolAddress, tokenId, loadingDelay, onDataLoaded]);

    // Format currency for consistent display
    const formatCurrency = (value: number): string => {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(value);
    };

    // Render nothing - this is a calculation-only component
    return null;
};

export default PositionDetails;
