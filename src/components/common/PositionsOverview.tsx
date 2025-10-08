import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Layers, Plus, RefreshCw, Minus } from "lucide-react";
import { Link } from "react-router-dom";
import { DataTable } from "@/components/ui/data-table";
import { columns, Position, createColumns } from "./positions-columns";
import { PositionsDataTableToolbar, PositionsDataTableViewOptions } from "./positions-data-table-toolbar";
import PositionsOverviewSkeleton from "./PositionsOverviewSkeleton";
import { useFormattedPositions, FormattedPosition } from "@/hooks/positions/useFormattedPositions";
import { useAccount } from "wagmi";
import PositionDetails from "./PositionDetails";
import { Address } from "viem";
import { Skeleton } from "../ui/skeleton";
import { PositionsStatus } from "@/types/position-filter-status";
import { usePositionFilterStore } from "@/state/positionFilterStore";
import { cn } from "@/lib/utils";
import { ZERO } from "@cryptoalgebra/satsuma-sdk";
import FilterPopover from "../common/FilterPopover";
import { usePool, PoolState } from "@/hooks/pools/usePool";
import { useToast } from "@/components/ui/use-toast";
import { AddIchiLiquidityModal } from "../modals/AddIchiLiquidityModal";
import { RemoveIchiLiquidityModal } from "../modals/RemoveIchiLiquidityModal";

interface PositionsOverviewProps {
    externalIsLoading?: boolean;
    customPositions?: FormattedPosition[];
    isLoadingPositions?: boolean;
    onAddIchiLiquidityClick?: (vaultAddress: Address) => void;
    onRemoveIchiLiquidityClick?: (vaultAddress: Address) => void;
}

// Skeleton for a single position row
const PositionRowSkeleton = () => {
    return (
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/30">
            <div className="flex items-center mr-8">
                <div className="flex -space-x-2 mr-2">
                    <div className="h-5 w-5 bg-zinc-800/50 rounded-full ring-1 ring-[#0F1218] flex items-center justify-center">
                        <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
                    </div>
                    <div className="h-5 w-5 bg-zinc-800/50 rounded-full -ml-2 ring-1 ring-[#0F1218] flex items-center justify-center">
                        <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
                    </div>
                </div>
                <Skeleton className="h-5 w-20 bg-zinc-800/30 animate-pulse rounded-md" />
            </div>
            <Skeleton className="h-5 w-24 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
            <Skeleton className="h-5 w-20 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
            <Skeleton className="h-5 w-16 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
            <Skeleton className="h-5 w-16 mr-8 bg-zinc-800/30 animate-pulse rounded-md" />
            <Skeleton className="h-6 w-20 mr-8 bg-zinc-800/30 animate-pulse rounded-full" />
            <Skeleton className="h-8 w-20 ml-auto bg-zinc-800/50 animate-pulse rounded-lg" />
        </div>
    );
};

// Helper to store position details in localStorage
const savePositionDetailsToCache = (positionId: string, details: Partial<Position>) => {
    try {
        // Get existing cache
        const cachedPositions = localStorage.getItem("positionDetails");
        const cache = cachedPositions ? JSON.parse(cachedPositions) : {};

        // Make sure APR and fees data are preserved if available
        const updatedDetails = {
            ...details,
            apr: details.apr || cache[positionId]?.apr || "0.0%",
            aprNumber: details.aprNumber !== undefined ? details.aprNumber : cache[positionId]?.aprNumber || 0,
            fees: details.fees && details.fees !== "$undefined" && details.fees !== "undefined" ? details.fees : "$0.00",
            feesNumber: details.feesNumber !== undefined ? details.feesNumber : cache[positionId]?.feesNumber || 0,
            // Ensure range and status are preserved
            range: details.range || cache[positionId]?.range || "0\u00A0—\u00A0∞",
            status: details.status || cache[positionId]?.status || "Out of Range",
            // Store position value
            value: details.value || cache[positionId]?.value || "$0.00",
            valueNumber: details.valueNumber !== undefined ? details.valueNumber : cache[positionId]?.valueNumber || 0,
            timestamp: Date.now(),
        };

        // Update cache with new details and timestamp
        cache[positionId] = updatedDetails;

        // Save back to localStorage
        localStorage.setItem("positionDetails", JSON.stringify(cache));
    } catch (error) {
        console.error("[POSITIONS OVERVIEW] Error saving position details to cache:", error);
    }
};

// Helper to check if cache is stale and clear it if needed
const checkAndClearCache = () => {
    try {
        const cachedPositions = localStorage.getItem("positionDetails");
        if (!cachedPositions) return;

        const cache = JSON.parse(cachedPositions);
        const oldestTimestamp = Object.values(cache as Record<string, any>).reduce((oldest: number, position: any) => {
            return position.timestamp && typeof position.timestamp === "number" && position.timestamp < oldest ? position.timestamp : oldest;
        }, Date.now());

        // If the oldest position is more than 15 minutes old, clear the cache
        const fifteenMinutesMs = 15 * 60 * 1000;
        if (Date.now() - oldestTimestamp > fifteenMinutesMs) {
            localStorage.removeItem("positionDetails");
        }
    } catch (error) {
        console.error("[POSITIONS OVERVIEW] Error checking cache age:", error);
        // If there's an error with the cache, it's safest to clear it
        localStorage.removeItem("positionDetails");
    }
};

// Helper to get position details from localStorage
const getPositionDetailsFromCache = (positionId: string): Partial<Position> | null => {
    try {
        // Get cache
        const cachedPositions = localStorage.getItem("positionDetails");
        if (!cachedPositions) return null;

        const cache = JSON.parse(cachedPositions);
        const cachedPosition = cache[positionId];

        // Check if cache is expired (30 minutes)
        if (cachedPosition && Date.now() - cachedPosition.timestamp < 30 * 60 * 1000) {
            // Remove timestamp from returned data
            const { timestamp, ...details } = cachedPosition;
            return details;
        }

        return null;
    } catch (error) {
        console.error("[POSITIONS OVERVIEW] Error getting position details from cache:", error);
        return null;
    }
};

const PositionsOverview: React.FC<PositionsOverviewProps> = ({
    externalIsLoading,
    customPositions,
    isLoadingPositions,
    onAddIchiLiquidityClick,
    onRemoveIchiLiquidityClick,
}) => {
    // Check and clear stale cache on component initialization
    useEffect(() => {
        checkAndClearCache();
    }, []);

    const { address: account } = useAccount();

    // Use customPositions if provided, otherwise use the hook
    const { positions: hookPositions, loading: hookPositionsLoading, refetch } = useFormattedPositions();

    // Determine which positions to use (custom or from hook)
    const initialPositions = customPositions || hookPositions;
    const positionsLoading = isLoadingPositions !== undefined ? isLoadingPositions : hookPositionsLoading;

    // Add a more robust loading state
    const [isDataConfirmed, setIsDataConfirmed] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [tableInstance, setTableInstance] = useState<any>(null);
    const [activeTab, setActiveTab] = useState("all");
    const [positions, setPositions] = useState<FormattedPosition[]>([]);
    const [positionsWithDetails, setPositionsWithDetails] = useState<Record<string, boolean>>({});
    const [isRefreshing, setIsRefreshing] = useState(false);

    // For ICHI modals
    const [addLiquidityModalOpen, setAddLiquidityModalOpen] = useState(false);
    const [removeLiquidityModalOpen, setRemoveLiquidityModalOpen] = useState(false);
    const [selectedVaultPosition, setSelectedVaultPosition] = useState<FormattedPosition | null>(null);

    // Get filter status from store
    const { filterStatus } = usePositionFilterStore();

    // New state to track which positions are still loading
    const [loadingPositions, setLoadingPositions] = useState<Record<string, boolean>>({});

    // New state to track if initial position loading is complete
    const [initialLoadingComplete, setInitialLoadingComplete] = useState(false);

    // Default sorting state by value in descending order
    const [defaultSorting] = useState([
        {
            id: "value",
            desc: true,
        },
    ]);

    // Use the proper columns based on tab type
    const columnsToUse = useMemo(() => {
        return createColumns();
    }, []);

    // Determine if the whole component should show loading state
    const isFullyLoading = externalIsLoading !== undefined ? externalIsLoading : positionsLoading;

    // Add this set to track positions we've already requested data for
    const [positionsRequested, setPositionsRequested] = useState<Set<string>>(new Set());

    const { toast } = useToast();

    // Reset internal states when externalIsLoading changes
    const isResettingRef = useRef(false);

    // Add a ref to track if we've already processed positions
    const hasProcessedPositionsRef = useRef(false);

    // Process positions only once on mount
    useEffect(() => {
        if (hasProcessedPositionsRef.current || !initialPositions.length) return;

        hasProcessedPositionsRef.current = true;
        // Process positions logic here
    }, [initialPositions]);

    // Initialize positions with the initial data and apply cached data if available
    useEffect(() => {
        if (initialPositions.length > 0) {
            // Apply any cached position details to initial positions
            const enhancedPositions = initialPositions.map((position) => {
                // For custom positions (from enhanced hook), skip cache lookup if we have complete data already
                if (customPositions && !position.isLoading) {
                    return position;
                }

                // Get cached position details if available
                const cachedDetails = getPositionDetailsFromCache(position.id);

                // Set better initial/default values for positions
                const defaultValues = {
                    range: "0\u00A0—\u00A0∞",
                    value: "$0.00",
                    valueNumber: 0,
                    apr: "0.0%",
                    aprNumber: 0,
                    fees: "$0.00",
                    feesNumber: 0,
                    status: "Out of Range" as "Out of Range" | "In Range",
                    isLoading: !cachedDetails, // Still mark as loading if no cache
                };

                // Merge cached data if available
                return {
                    ...position,
                    ...defaultValues,
                    // Use cached values if available, otherwise use defaults
                    ...(cachedDetails || {}),
                };
            });

            setPositions(enhancedPositions);

            // When using custom positions from enhanced hook, we can mark loading as complete immediately
            if (customPositions) {
                setInitialLoadingComplete(true);
                setIsDataConfirmed(true); // Also update this state for consistent state management

                // Initialize the positions with all marked as complete
                const detailsMap: Record<string, boolean> = {};
                const loadingMap: Record<string, boolean> = {};

                enhancedPositions.forEach((pos) => {
                    detailsMap[pos.id] = true;
                    loadingMap[pos.id] = false;
                });

                setPositionsWithDetails(detailsMap);
                setLoadingPositions(loadingMap);
                return;
            }

            // Only do this for regular hook positions
            // Initialize the positions with details tracking
            const detailsMap: Record<string, boolean> = {};
            const loadingMap: Record<string, boolean> = {};

            enhancedPositions.forEach((pos) => {
                const hasCache = !!getPositionDetailsFromCache(pos.id);
                detailsMap[pos.id] = hasCache;
                loadingMap[pos.id] = !hasCache; // Not loading if we have cache
            });

            setPositionsWithDetails(detailsMap);
            setLoadingPositions(loadingMap);

            // If all positions have cached data, mark initial loading as complete
            const allCached = enhancedPositions.every((pos) => !!getPositionDetailsFromCache(pos.id));
            if (allCached) {
                setInitialLoadingComplete(true);
                setIsDataConfirmed(true); // Also update this state for consistent state management
            } else {
                // Initial loading is still in progress
                setInitialLoadingComplete(false);
            }
        } else if (!positionsLoading) {
            // If we have no positions and we're not loading anymore, mark as complete
            setInitialLoadingComplete(true);
            setIsDataConfirmed(false); // No positions, so data is confirmed, but empty
        }
    }, [initialPositions, positionsLoading, customPositions]);

    // Reset internal states when externalIsLoading changes
    useEffect(() => {
        if (externalIsLoading && !isResettingRef.current) {
            isResettingRef.current = true;
            // Reset loading complete status
            setInitialLoadingComplete(false);

            // Reset positions requested tracking to force refresh of position details
            setPositionsRequested(new Set());

            // Reset position loading states
            if (positions.length > 0) {
                const loadingMap: Record<string, boolean> = {};
                positions.forEach((pos) => {
                    loadingMap[pos.id] = true;
                });
                setLoadingPositions(loadingMap);

                // Mark positions as loading
                setPositions((prevPositions) =>
                    prevPositions.map((pos) => ({
                        ...pos,
                        isLoading: true,
                    })),
                );
            }
            isResettingRef.current = false;
        }
    }, [externalIsLoading, positions]);

    // Optimize position details loading
    const handlePositionDetailsLoaded = useCallback((positionId: string, details: Partial<Position>) => {
        if (!positionId || !details) return;

        // Update positions list with the validated data
        setPositions((prevPositions) => {
            // Don't update if this position is already properly loaded
            const existingPosition = prevPositions.find((p) => p.id === positionId);
            if (
                existingPosition &&
                !existingPosition.isLoading &&
                existingPosition.range !== "Loading..." &&
                existingPosition.range !== "0\u00A0—\u00A0∞" &&
                existingPosition.range === details.range
            ) {
                return prevPositions;
            }

            return prevPositions.map((pos) => {
                if (pos.id === positionId) {
                    return {
                        ...pos,
                        ...details,
                        isLoading: false,
                    };
                }
                return pos;
            });
        });

        // Mark this position as having details loaded
        setPositionsWithDetails((prev) => ({
            ...prev,
            [positionId]: true,
        }));

        // Mark this position as no longer loading
        setLoadingPositions((prev) => {
            const newState = {
                ...prev,
                [positionId]: false,
            };

            // Check if all positions are loaded
            const allLoaded = Object.values(newState).every((isLoading) => !isLoading);
            if (allLoaded) {
                setInitialLoadingComplete(true);
            }

            return newState;
        });
    }, []);

    // Apply search filter directly to the table when tableInstance is available
    useEffect(() => {
        if (tableInstance && tableInstance.getColumn && tableInstance.getColumn("pair")) {
            tableInstance.getColumn("pair").setFilterValue(searchTerm);

            // Reset pagination when search term changes
            if (tableInstance.setPageIndex) {
                tableInstance.setPageIndex(0);
            }
        }
    }, [searchTerm, tableInstance]);

    // Set custom meta handlers on the table instance
    useEffect(() => {
        if (tableInstance && customPositions) {
            // Set meta handlers for add/remove liquidity
            (tableInstance.options || tableInstance).meta = {
                addLiquidity: (vaultAddress) => {
                    // Use the prop handler if provided, otherwise use internal handler
                    if (onAddIchiLiquidityClick) {
                        onAddIchiLiquidityClick(vaultAddress);
                    } else {
                        setSelectedVaultPosition(
                            positions.find((p) => p.rawPosition?.vaultAddress?.toLowerCase() === vaultAddress.toLowerCase()) || null,
                        );
                        setAddLiquidityModalOpen(true);
                    }
                },
                removeLiquidity: (vaultAddress) => {
                    // Use the prop handler if provided, otherwise use internal handler
                    if (onRemoveIchiLiquidityClick) {
                        onRemoveIchiLiquidityClick(vaultAddress);
                    } else {
                        setSelectedVaultPosition(
                            positions.find((p) => p.rawPosition?.vaultAddress?.toLowerCase() === vaultAddress.toLowerCase()) || null,
                        );
                        setRemoveLiquidityModalOpen(true);
                    }
                },
            };
        }
    }, [tableInstance, positions, customPositions, onAddIchiLiquidityClick, onRemoveIchiLiquidityClick]);

    // Update handleRefresh to accept showToast
    const handleRefresh = useCallback(
        async (showToast = true) => {
            if (isRefreshing) return;

            if (!showToast) {
                // Only refetch data if needed, but do not set loading states or reset positions
                if (!customPositions && refetch) {
                    await refetch();
                }
                return;
            }

            setIsRefreshing(true);

            try {
                localStorage.removeItem("positionDetails");
                setPositionsWithDetails({});
                setPositionsRequested(new Set());
                setInitialLoadingComplete(false);
                const newLoadingMap: Record<string, boolean> = {};
                initialPositions.forEach((pos) => {
                    newLoadingMap[pos.id] = true;
                });
                setLoadingPositions(newLoadingMap);
                setPositions(
                    initialPositions.map((position) => ({
                        ...position,
                        isLoading: true,
                    })),
                );
                if (!customPositions && refetch) {
                    await refetch();
                }
                await new Promise((resolve) => setTimeout(resolve, 500));
                toast({
                    title: "Positions refreshed",
                    description: "Your positions data has been refreshed successfully.",
                    duration: 3000,
                });
            } catch (error) {
                console.error("[POSITIONS OVERVIEW] Error during position refresh:", error);
                toast({
                    title: "Refresh failed",
                    description: "There was an error refreshing your positions data. Please try again.",
                    variant: "destructive",
                    duration: 5000,
                });
            } finally {
                setIsRefreshing(false);
            }
        },
        [isRefreshing, refetch, initialPositions, customPositions, toast],
    );

    // Check if user has positions - only consider it if we've confirmed data
    const hasPositions = account && (isDataConfirmed ? positions.length > 0 : initialPositions.length > 0 || isFullyLoading);

    // Check if all position details are loaded
    const allDetailsLoaded = Object.values(positionsWithDetails).every((loaded) => loaded);

    // Pre-compute pool data for all positions
    const positionPoolStatuses = useMemo(() => {
        const statusMap: Record<string, { isInRange: boolean }> = {};

        positions.forEach((position) => {
            if (
                position.rawPosition &&
                position.rawPosition.tickLower !== undefined &&
                position.rawPosition.tickUpper !== undefined &&
                position.rawPosition.pool
            ) {
                try {
                    // Default to existing status
                    statusMap[position.id] = { isInRange: position.status === "In Range" };

                    // We can't use hooks here, so we'll rely on the existing status
                    // from the position.status field which is set by PositionDetails
                } catch (error) {
                    console.error(`Error processing pool data for position ${position.id}:`, error);
                    // Keep the existing status
                    statusMap[position.id] = { isInRange: position.status === "In Range" };
                }
            }
        });

        return statusMap;
    }, [positions]);

    // Enhance position data with loading state for rendering
    const enhancedPositions = useMemo(() => {
        // Get positions with all loading info
        const positionsWithLoading = positions.map((position) => {
            // Check if position is closed using multiple methods for robustness
            let isClosed = false;
            try {
                // Primary check: Check if liquidity is zero
                if (position.rawPosition?.liquidity !== undefined) {
                    try {
                        // Use native BigInt comparison
                        isClosed = BigInt(position.rawPosition.liquidity.toString()) === 0n;
                    } catch (err) {
                        // Fallback to string/number comparison if BigInt conversion fails
                        isClosed = position.rawPosition.liquidity === "0" || position.rawPosition.liquidity === 0 || position.valueNumber === 0;
                    }
                } else {
                    // If liquidity is undefined, check position value
                    isClosed = position.valueNumber === 0;
                }
            } catch (error) {
                console.error("Error checking if position is closed:", error);
                // Last resort fallback - check both liquidity and value
                isClosed = position.rawPosition?.liquidity === "0" || position.valueNumber === 0;
            }

            // CRITICAL FIX: If we've been waiting too long, force isLoading to false
            const isStillLoading = initialLoadingComplete ? false : position.isLoading || false;

            // Preserve the position's status that was set by PositionDetails
            // Do not override it here, just use what's already in the position object
            const status = position.status;

            return {
                ...position,
                isLoading: isStillLoading, // Force to false if initialLoadingComplete is true
                isClosed,
                status, // Use the status that's already been set by PositionDetails
            };
        });

        return positionsWithLoading;
    }, [positions, initialLoadingComplete]);

    // Add position type filter state
    const [positionTypeFilter, setPositionTypeFilter] = useState<"all" | "automated" | "manual">("all");

    // Update filtered positions to include position type filter
    const filteredPositions = useMemo(() => {
        return enhancedPositions.filter((position) => {
            // First apply position type filter
            if (positionTypeFilter !== "all" && position.type !== positionTypeFilter) {
                return false;
            }

            // Then apply status filters
            if (!filterStatus[PositionsStatus.OPEN] && !filterStatus[PositionsStatus.CLOSED]) {
                return false;
            }

            if (filterStatus[PositionsStatus.OPEN] && filterStatus[PositionsStatus.CLOSED]) {
                return true;
            }

            if (filterStatus[PositionsStatus.OPEN] && !position.isClosed) {
                return true;
            }

            if (filterStatus[PositionsStatus.CLOSED] && position.isClosed) {
                return true;
            }

            return false;
        });
    }, [enhancedPositions, filterStatus, positionTypeFilter]);

    // Handlers for ICHI modals
    const handleOpenAddLiquidity = () => {
        // For simplicity, just use the first position's vault address if available
        if (initialPositions && initialPositions.length > 0) {
            setSelectedVaultPosition(initialPositions[0]);
            setAddLiquidityModalOpen(true);
        } else {
            // If no positions exist yet, we can still open the modal with a default vault
            // For a real implementation, you might want to fetch available vaults
            setAddLiquidityModalOpen(true);
        }
    };

    const handleOpenRemoveLiquidity = () => {
        // For simplicity, just use the first position's vault address if available
        if (initialPositions && initialPositions.length > 0) {
            setSelectedVaultPosition(initialPositions[0]);
            setRemoveLiquidityModalOpen(true);
        }
    };

    const handleCloseAddLiquidity = () => {
        setAddLiquidityModalOpen(false);
    };

    const handleCloseRemoveLiquidity = () => {
        setRemoveLiquidityModalOpen(false);
    };

    const handleLiquiditySuccess = () => {
        // Refresh positions data after successful operation
        handleRefresh();
    };

    // Only show the skeleton on first load when no positions data exists
    if (isFullyLoading && positions.length === 0 && !isDataConfirmed) {
        // Still declare all the hooks, even if returning early, to maintain hook order
        // This prevents "rendered more hooks than during previous render" errors
        useEffect(() => {
            // Empty effect for force complete timeout
            return () => {};
        }, [filteredPositions, initialLoadingComplete]);

        useEffect(() => {
            // Empty effect for safety timeout
            return () => {};
        }, [initialPositions, initialLoadingComplete]);

        useEffect(() => {
            // Empty effect for secondary timeout
            return () => {};
        }, [positions, initialLoadingComplete]);

        useEffect(() => {
            // Empty effect for throttle
            return () => {};
        }, []);

        return <PositionsOverviewSkeleton />;
    }

    // Add a debug useEffect to track the loading state
    useEffect(() => {
        if (filteredPositions.length > 0) {
            // Only log the count and loading states for better readability
            const loadingCount = filteredPositions.filter((p) => p.isLoading).length;

            // CRITICAL FIX: If the table has positions but they're all still loading after 5 seconds,
            // force initialLoadingComplete to true to ensure they display
            if (loadingCount > 0 && !initialLoadingComplete) {
                const forceCompleteTimeout = setTimeout(() => {
                    setInitialLoadingComplete(true);

                    // Force update positions to show with isLoading=false
                    setPositions((prev) =>
                        prev.map((pos) => ({
                            ...pos,
                            isLoading: false,
                        })),
                    );
                }, 5000);

                return () => clearTimeout(forceCompleteTimeout);
            }
        }
        // Always return a cleanup function, even if empty
        return () => {};
    }, [filteredPositions, initialLoadingComplete]);

    // Add a safety timeout for loading state
    useEffect(() => {
        // If positions are loaded but initialLoadingComplete is still false after a timeout,
        // force it to true to prevent infinite loading state
        if (initialPositions.length > 0 && !initialLoadingComplete) {
            const safetyTimeout = setTimeout(() => {
                // Also reset any remaining loading positions
                setLoadingPositions((prev) => {
                    const updatedMap = { ...prev };
                    Object.keys(updatedMap).forEach((id) => {
                        updatedMap[id] = false;
                    });
                    return updatedMap;
                });

                // Force update positions to ensure they display with default values if needed
                setPositions((prev) => {
                    return prev.map((pos) => {
                        if (pos.isLoading) {
                            // For positions that are still loading, set default values
                            return {
                                ...pos,
                                isLoading: false,
                                range: pos.range !== "Loading..." ? pos.range : "0\u00A0—\u00A0∞",
                                value: pos.value !== "$0.00" ? pos.value : "$0.00",
                                valueNumber: pos.valueNumber || 0,
                                apr: pos.apr !== "0.0%" ? pos.apr : "0.0%",
                                aprNumber: pos.aprNumber || 0,
                                fees: pos.fees !== "$0.00" ? pos.fees : "$0.00",
                                feesNumber: pos.feesNumber || 0,
                                status: pos.status || "Out of Range",
                            };
                        }
                        return pos;
                    });
                });

                setInitialLoadingComplete(true);
            }, 3000); // Reduce from 5000ms to 3000ms for faster display

            return () => clearTimeout(safetyTimeout);
        }
    }, [initialPositions, initialLoadingComplete]);

    // Add a secondary timeout for very slow position loading to ensure the UI doesn't get stuck
    useEffect(() => {
        // If we have positions but they're all stuck in loading state, force completion after a longer timeout
        if (positions.length > 0 && positions.some((p) => p.isLoading) && !initialLoadingComplete) {
            const finalSafetyTimeout = setTimeout(() => {
                // Force all positions to be marked as not loading and set default values
                setPositions((prev) =>
                    prev.map((pos) => ({
                        ...pos,
                        isLoading: false,
                        range: pos.range !== "Loading..." ? pos.range : "0\u00A0—\u00A0∞",
                        value: pos.value !== "$0.00" ? pos.value : "$0.00",
                        valueNumber: pos.valueNumber || 0,
                        apr: pos.apr !== "0.0%" ? pos.apr : "0.0%",
                        aprNumber: pos.aprNumber || 0,
                        fees: pos.fees !== "$0.00" ? pos.fees : "$0.00",
                        feesNumber: pos.feesNumber || 0,
                        status: pos.status || "Out of Range",
                    })),
                );

                // Force loading to be complete
                setInitialLoadingComplete(true);
            }, 5000); // Reduce from 8 seconds to 5 seconds for faster display

            return () => clearTimeout(finalSafetyTimeout);
        }
    }, [positions, initialLoadingComplete]);

    // Add a throttle to avoid duplicate component renders
    useEffect(() => {
        // Process cached positions only once per initialization
        const processedKey = "positions_processed_timestamp";
        const lastProcessed = localStorage.getItem(processedKey);
        const now = Date.now();

        if (!lastProcessed || now - Number(lastProcessed) > 30000) {
            // 30 seconds
            localStorage.setItem(processedKey, now.toString());
        }
    }, []);

    return (
        <Card className="bg-card border border-zinc-800/50 rounded-xl overflow-hidden mb-6">
            <CardHeader className="pb-2 border-b border-zinc-800/30">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-base text-zinc-400 flex items-center">
                        <Layers className="mr-2 h-4 w-4" />
                        My Positions
                    </CardTitle>
                    <div className="flex items-center">
                        {(hasPositions || isFullyLoading) && (
                            <Button
                                onClick={() => handleRefresh()}
                                variant="ghost"
                                size="sm"
                                className="mr-2 h-6 w-6 p-0 text-white hover:text-white/80"
                                disabled={isRefreshing}
                                title="Refresh positions data"
                            >
                                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin text-white" : ""}`} />
                                <span className="sr-only">Refresh</span>
                            </Button>
                        )}
                        <div className="text-xs text-zinc-500 flex items-center">
                            {isRefreshing && <span className="text-primary text-xs mr-2">Refreshing...</span>}
                            {isFullyLoading
                                ? "Loading positions..."
                                : hasPositions
                                  ? `${filteredPositions.length} positions`
                                  : "You have no positions"}
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-4 px-4">
                {/* Position Details Components (invisible) - Only render for Manual positions */}
                {!customPositions &&
                    initialPositions.map((position, index) => {
                        // Get the raw position data from the usePositions hook
                        const rawPosition = position.rawPosition;
                        if (!rawPosition) {
                            return null;
                        }

                        // Skip if we've already requested this position's data in this session
                        if (positionsRequested.has(position.id)) {
                            return null;
                        }

                        // Check if we already have this position data in cache
                        const cachedData = getPositionDetailsFromCache(position.id);

                        // Skip if we already have non-loading data with valid range
                        const existingPosition = positions.find((p) => p.id === position.id);
                        if (
                            existingPosition &&
                            !existingPosition.isLoading &&
                            existingPosition.range &&
                            existingPosition.range !== "Loading..." &&
                            existingPosition.range !== "0\u00A0—\u00A0∞"
                        ) {
                            // Still mark as requested so we don't try again
                            setPositionsRequested((prev) => new Set([...prev, position.id]));
                            return null;
                        }

                        // Add a staggered delay to avoid all positions loading at once
                        const staggerDelay = index * 50; // 50ms between each position

                        // Mark this position as requested to avoid duplicate loads
                        setPositionsRequested((prev) => new Set([...prev, position.id]));

                        // Generate a unique key that's stable across renders unless refreshing
                        const componentKey = `position-${position.id}-${isRefreshing ? Date.now() : "load"}`;

                        return (
                            <PositionDetails
                                key={componentKey}
                                poolAddress={rawPosition.pool as Address}
                                tokenId={rawPosition.tokenId.toString()}
                                tickLower={rawPosition.tickLower}
                                tickUpper={rawPosition.tickUpper}
                                liquidity={rawPosition.liquidity}
                                loadingDelay={staggerDelay}
                                onDataLoaded={(data) => {
                                    handlePositionDetailsLoaded(position.id, data);
                                }}
                            />
                        );
                    })}

                {hasPositions || isFullyLoading ? (
                    // Show positions table when user has positions or is loading
                    <div className="space-y-4">
                        <div className="flex flex-col space-y-4">
                            <div className="flex flex-col md:flex-row justify-between items-center">
                                <div className="flex items-center space-x-4">
                                    {tableInstance && (
                                        <PositionsDataTableToolbar table={tableInstance} activeTab={activeTab} setActiveTab={setActiveTab} />
                                    )}
                                </div>
                                <div className="flex items-center mt-4 md:mt-0">
                                    <div className="mr-2">
                                        <FilterPopover positionTypeFilter={positionTypeFilter} setPositionTypeFilter={setPositionTypeFilter} />
                                    </div>
                                    {tableInstance && (
                                        <PositionsDataTableViewOptions table={tableInstance} refreshPositions={() => handleRefresh(false)} />
                                    )}
                                </div>
                            </div>

                            <div className="position-table-container">
                                <DataTable
                                    columns={columnsToUse}
                                    data={filteredPositions.map((pos) => {
                                        // Final validation to ensure data is displayable
                                        const validatedPosition = {
                                            ...pos,
                                            isLoading: false, // Force isLoading to false to ensure rows display properly
                                            // Final formatting for display with better defaults
                                            range: pos.range && pos.range !== "Loading..." ? pos.range : "0\u00A0—\u00A0∞",
                                            value: pos.value && pos.value !== "$0.00" && pos.value !== "$undefined" ? pos.value : "$0.00",
                                            apr: pos.apr && pos.apr !== "0.0%" && pos.apr !== "undefined%" ? pos.apr : "0.0%",
                                            fees: pos.fees && pos.fees !== "$0.00" && pos.fees !== "$undefined" ? pos.fees : "$0.00",
                                            status: pos.status || "Out of Range",
                                        };
                                        return validatedPosition;
                                    })}
                                    searchColumn="pair"
                                    searchValue={searchTerm}
                                    onTableCreated={setTableInstance}
                                    initialSorting={defaultSorting}
                                />
                            </div>
                        </div>

                        {filteredPositions.length > 0 && !customPositions && (
                            <div className="mt-4 flex justify-end">
                                <Link to="/liquidity">
                                    <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg py-2 flex items-center justify-center px-6">
                                        <Plus className="h-4 w-4 mr-1" />
                                        Open Position
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                ) : (
                    // Show CTA when user has no positions
                    <div className="py-6 flex flex-col items-center">
                        <div className="flex items-center mb-4">
                            <div className="h-6 w-6 bg-white/80 rounded-full mr-1 ring-1 ring-[#0F1218]"></div>
                            <div className="h-6 w-6 bg-zinc-400 rounded-full -ml-2 ring-1 ring-[#0F1218]"></div>
                        </div>
                        <p className="text-zinc-400 text-sm mb-4 text-center">You don't have any open positions yet</p>
                        {customPositions ? (
                            <Link to="/liquidity">
                                <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg py-2 flex items-center justify-center px-6">
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Liquidity
                                </Button>
                            </Link>
                        ) : (
                            <Link to="/liquidity">
                                <Button className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg py-2 flex items-center justify-center px-6">
                                    <Plus className="h-4 w-4 mr-1" />
                                    Open Position
                                </Button>
                            </Link>
                        )}
                    </div>
                )}

                {/* ICHI Liquidity Modals */}
                {selectedVaultPosition && selectedVaultPosition.rawPosition && (
                    <AddIchiLiquidityModal
                        isOpen={addLiquidityModalOpen}
                        onClose={handleCloseAddLiquidity}
                        vaultAddress={selectedVaultPosition.rawPosition.vaultAddress as Address}
                        initialVaultInfo={null}
                        onDepositSuccess={handleLiquiditySuccess}
                        initialSharesUSD={selectedVaultPosition.value}
                    />
                )}

                {selectedVaultPosition && selectedVaultPosition.rawPosition && (
                    <RemoveIchiLiquidityModal
                        isOpen={removeLiquidityModalOpen}
                        onClose={handleCloseRemoveLiquidity}
                        vaultAddress={selectedVaultPosition.rawPosition.vaultAddress as Address}
                        initialVaultInfo={null}
                        onWithdrawSuccess={handleLiquiditySuccess}
                        initialSharesUSD={selectedVaultPosition.value}
                    />
                )}
            </CardContent>
        </Card>
    );
};

export default PositionsOverview;
