import React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Settings, Loader2, Infinity, Plus, Minus } from "lucide-react";
import TokenIcon from "@/components/common/TokenIcon";
import { Link } from "react-router-dom";
import { formatAmount } from "@/utils/common/formatAmount";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { Address } from "viem";
import AutomatedManageButton from "./AutomatedManageButton";

// Define custom meta type for our tables
interface CustomTableMeta {
    addLiquidity?: (vaultAddress: Address) => void;
    removeLiquidity?: (vaultAddress: Address) => void;
}

// Update the Position type to include position type
export interface Position {
    id: string;
    pair: string;
    icon1?: string;
    icon2?: string;
    range: string;
    value: string;
    valueNumber: number;
    apr: string;
    aprNumber: number;
    status: "In Range" | "Out of Range" | "Automated";
    fees: string;
    feesNumber?: number;
    isClosed: boolean;
    isLoading: boolean;
    shares?: string;
    type: "automated" | "manual";
    rawPosition?: any;
    token0?: { address: string; symbol: string; decimals: number };
    token1?: { address: string; symbol: string; decimals: number };
}

// Loading cell component
const LoadingCell = ({ width = "60px" }: { width?: string }) => (
    <div className="flex items-center">
        <Skeleton className="h-5 bg-zinc-800/30 animate-pulse rounded-md" style={{ width }} />
    </div>
);

// Animated loading cell with pulsing effect for token icons
const LoadingPairCell = () => (
    <div className="flex items-center">
        <div className="flex -space-x-2 mr-2">
            <div className="h-5 w-5 bg-zinc-800/50 rounded-full ring-1 ring-[#0F1218] flex items-center justify-center">
                <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
            </div>
            <div className="h-5 w-5 bg-zinc-800/50 rounded-full -ml-2 ring-1 ring-[#0F1218] flex items-center justify-center">
                <Skeleton className="h-4 w-4 rounded-full animate-pulse" />
            </div>
        </div>
        <Skeleton className="h-5 w-16 bg-zinc-800/30 rounded-md animate-pulse" />
    </div>
);

// Loading cell for status with badge-like appearance
const LoadingStatusCell = () => (
    <div className="flex items-center">
        <Skeleton className="h-6 w-20 bg-zinc-800/30 rounded-full animate-pulse" />
    </div>
);

// Button loading cell
const LoadingButtonCell = () => (
    <div className="flex justify-end">
        <Skeleton className="h-8 w-20 bg-zinc-800/50 rounded-lg animate-pulse" />
    </div>
);

// Function to convert compact notation to decimal format
const convertCompactToDecimal = (value: string): string => {
    if (!value) return value;

    // Check if the value uses a suffix like M, K, B
    const suffixMatch = value.match(/([0-9.]+)([KMB])/);
    if (!suffixMatch) return value;

    const number = parseFloat(suffixMatch[1]);
    const suffix = suffixMatch[2];

    let fullNumber: number;
    switch (suffix) {
        case "K":
            fullNumber = number * 1000;
            break;
        case "M":
            fullNumber = number * 1000000;
            break;
        case "B":
            fullNumber = number * 1000000000;
            break;
        default:
            return value;
    }

    // Format very small numbers with 6 decimal places
    if (fullNumber < 0.01) {
        return fullNumber.toFixed(6);
    }

    return fullNumber.toString();
};

// Create a function to generate columns that work for both automated and manual positions
export const createColumns = (): ColumnDef<Position>[] => {
    return [
        // Pair column
        {
            accessorKey: "pair",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Pair
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingPairCell />;
                }

                return (
                    <div className="flex items-center">
                        <div className="flex -space-x-2 mr-2">
                            <div className="h-5 w-5 bg-white/80 rounded-full ring-1 ring-[#0F1218] flex items-center justify-center">
                                <TokenIcon symbol={position.pair.split("/")[0]} size={20} variant="background" className="rounded-full" />
                            </div>
                            <div className="h-5 w-5 bg-zinc-400 rounded-full -ml-2 ring-1 ring-[#0F1218] flex items-center justify-center">
                                <TokenIcon symbol={position.pair.split("/")[1]} size={20} variant="background" className="rounded-full" />
                            </div>
                        </div>
                        <span className="font-medium text-white truncate max-w-[80px] sm:max-w-none">{position.pair}</span>
                    </div>
                );
            },
            enableSorting: true,
            enableHiding: false,
            filterFn: (row, id, value) => {
                return String(row.getValue(id)).toLowerCase().includes(String(value).toLowerCase());
            },
            meta: {
                className: "min-w-[120px]",
            },
        },

        // Type column
        {
            accessorKey: "type",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Type
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingCell width="80px" />;
                }

                return (
                    <div className="text-left">
                        <span
                            className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                                position.type === "automated" ? "bg-blue-500/10 text-blue-500" : "bg-purple-500/10 text-purple-500"
                            }`}
                        >
                            {position.type === "automated" ? "Automated" : "Manual"}
                        </span>
                    </div>
                );
            },
            enableSorting: true,
            enableHiding: true,
            meta: {
                className: "hidden md:table-cell min-w-[100px]",
            },
        },

        // Range column
        {
            accessorKey: "range",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Range
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingCell width="80px" />;
                }

                // Special case for Automated positions
                if (position.type === "automated") {
                    return (
                        <div className="text-left">
                            <span className="px-2 py-1 rounded-full text-xs whitespace-nowrap bg-blue-500/10 text-blue-500">Automated</span>
                        </div>
                    );
                }

                // Handle manual position ranges
                try {
                    let formattedRange = position.range || "N/A";

                    if (formattedRange === "undefined — undefined" || formattedRange === "NaN — NaN") {
                        return <div className="text-zinc-400 text-left">N/A</div>;
                    }

                    const parts = formattedRange.split("—").map((part) => part.trim());
                    let lowerBound = parts[0];
                    let upperBound = parts[1] || "";

                    if (lowerBound === "undefined" || lowerBound === "NaN") lowerBound = "0";
                    if (upperBound === "undefined" || upperBound === "NaN") upperBound = "∞";

                    if (
                        upperBound.includes("e+") ||
                        upperBound.includes("Infinity") ||
                        (parseFloat(upperBound) > 1e10 && !isNaN(parseFloat(upperBound)))
                    ) {
                        upperBound = "∞";
                    }

                    if (!isNaN(parseFloat(lowerBound)) && parseFloat(lowerBound) < 0.000001 && parseFloat(lowerBound) > 0) {
                        lowerBound = "0";
                    }

                    return (
                        <div className="text-zinc-400 text-left flex items-center whitespace-nowrap overflow-hidden">
                            {upperBound === "∞" ? (
                                <>
                                    <span className="truncate">{lowerBound}</span>
                                    <span className="mx-1 flex-shrink-0">—</span>
                                    <Infinity className="h-3.5 w-3.5 text-zinc-400 relative -top-[1px] flex-shrink-0" />
                                </>
                            ) : (
                                <span className="truncate">{`${lowerBound} — ${upperBound}`}</span>
                            )}
                        </div>
                    );
                } catch (error) {
                    console.error("Error formatting range:", error, position);
                    return <div className="text-zinc-400 text-left">N/A</div>;
                }
            },
            enableSorting: true,
            enableHiding: true,
            meta: {
                className: "hidden md:table-cell min-w-[100px]",
            },
        },

        // Value column
        {
            accessorKey: "value",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Value
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingCell width="90px" />;
                }

                const formattedValue =
                    typeof position.valueNumber === "number" && !isNaN(position.valueNumber)
                        ? position.valueNumber.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                          })
                        : "N/A";

                return <div className="text-zinc-400 text-left whitespace-nowrap overflow-hidden truncate">{formattedValue}</div>;
            },
            sortingFn: (rowA, rowB) => {
                return rowA.original.valueNumber - rowB.original.valueNumber;
            },
            enableSorting: true,
            meta: {
                className: "min-w-[90px]",
            },
        },

        // APR column
        {
            accessorKey: "apr",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        APR
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingCell width="60px" />;
                }

                // Ensure we have valid APR display value - default to "0.0%" if empty or undefined
                const aprDisplay = position.apr && position.apr !== "undefined%" && position.apr !== "N/A" ? position.apr : "0.00%";

                return <div className="text-zinc-400 text-left whitespace-nowrap">{aprDisplay}</div>;
            },
            sortingFn: (rowA, rowB) => {
                return rowA.original.aprNumber - rowB.original.aprNumber;
            },
            enableSorting: true,
            enableHiding: true,
            meta: {
                className: "hidden md:table-cell min-w-[70px]",
            },
        },

        // Fees column
        {
            accessorKey: "fees",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Fees
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingCell width="70px" />;
                }

                // Ensure we have valid fee display value - default to "$0.00" if empty, undefined, or incorrectly formatted
                const fees = position.fees && position.fees !== "$undefined" && position.fees !== "undefined" ? position.fees : "$0.00";

                return <div className="text-zinc-400 text-left whitespace-nowrap">{fees}</div>;
            },
            sortingFn: (rowA, rowB) => {
                return (rowA.original.feesNumber || 0) - (rowB.original.feesNumber || 0);
            },
            enableSorting: true,
            enableHiding: true,
            meta: {
                className: "hidden md:table-cell min-w-[80px]",
            },
        },

        // Status column
        {
            accessorKey: "status",
            header: ({ column }) => {
                const isSorted = column.getIsSorted();
                return (
                    <div
                        className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                        onClick={() => column.toggleSorting(isSorted === "asc")}
                    >
                        Status
                        {isSorted ? (
                            isSorted === "asc" ? (
                                <ChevronUp className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            ) : (
                                <ChevronDown className="ml-2 h-4 w-4 transition-transform duration-200 text-primary" />
                            )
                        ) : (
                            <ArrowUpDown className="ml-2 h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                    </div>
                );
            },
            cell: ({ row }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingStatusCell />;
                }

                // Check if position is closed
                const isClosed = position.isClosed;

                return <div className="text-left">{renderStatus(position)}</div>;
            },
            enableSorting: true,
            enableHiding: true,
            filterFn: (row, id, value) => {
                return value === "all" || String(row.getValue(id)) === String(value);
            },
            meta: {
                className: "min-w-[100px]",
            },
        },

        // Actions column
        {
            id: "actions",
            cell: ({ row, table }) => {
                const position = row.original;
                const isLoading = position.isLoading;

                if (isLoading) {
                    return <LoadingButtonCell />;
                }

                const tableMeta = table?.options?.meta as CustomTableMeta;

                return (
                    <div key={position.id} className="text-right flex items-center justify-end space-x-2">
                        {/* Render Add/Remove buttons for automated positions */}
                        {position.type === "automated" && position.rawPosition?.vaultAddress && (
                            <>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (tableMeta?.addLiquidity) {
                                            tableMeta.addLiquidity(position.rawPosition.vaultAddress);
                                        }
                                    }}
                                >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Add
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-xs"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (tableMeta?.removeLiquidity) {
                                            tableMeta.removeLiquidity(position.rawPosition.vaultAddress);
                                        }
                                    }}
                                >
                                    <Minus className="h-3 w-3 mr-1" />
                                    Remove
                                </Button>
                            </>
                        )}

                        {/* Render Manage button based on position type */}
                        {position.type === "automated" ? (
                            <AutomatedManageButton vaultAddress={position.id as Address} />
                        ) : (
                            position.rawPosition?.pool && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg text-xs"
                                    asChild
                                >
                                    <Link to={`/pool/${position.rawPosition.pool.toLowerCase()}`}>
                                        <Settings className="h-3 w-3 mr-1" />
                                        <span className="hidden sm:inline">Manage</span>
                                        <span className="sm:hidden">Edit</span>
                                    </Link>
                                </Button>
                            )
                        )}
                    </div>
                );
            },
            enableSorting: false,
            enableHiding: false,
            meta: {
                className: "w-[80px] sm:w-[100px]",
            },
        },
    ];
};

// For backward compatibility, export the columns array with default settings
export const columns = createColumns();

// Cell renderer for the status column
const renderStatus = (position: Position) => {
    return (
        <div className="flex items-center flex-wrap gap-1">
            {/* Show status with appropriate color */}
            <span
                className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                    position.status === "In Range" || position.status === "Automated"
                        ? "bg-green-500/10 text-green-500"
                        : "bg-red-500/10 text-red-500"
                }`}
            >
                {position.status === "Automated" ? "In Range" : position.status}
            </span>
            {/* Conditionally show Closed status with a neutral badge */}
            {position.isClosed && <span className="px-2 py-1 rounded-full text-xs bg-zinc-700/50 text-zinc-400 whitespace-nowrap">Closed</span>}
        </div>
    );
};
