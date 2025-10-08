import { ColumnDef } from "@tanstack/react-table";
import { HeaderItem } from "./common";
import { formatUSD } from "@/utils/common/formatUSD";
import { formatETHWithCommas, isETHorWETH } from "@/utils/common/formatETH";
import { Button } from "@/components/ui/button";
import { Settings, ArrowUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface MyPosition {
    id: number;
    outOfRange: boolean;
    range: string;
    liquidityUSD: number;
    feesUSD: number;
    apr: number;
    pool?: string;
    token0Symbol?: string;
    token1Symbol?: string;
    token0Amount?: number;
    token1Amount?: number;
}

// Define the meta type for the table
type TableMeta = {
    action?: (id: number) => void;
};

export const myPositionsColumns: ColumnDef<MyPosition>[] = [
    {
        accessorKey: "id",
        header: ({ column }) => {
            const isSorted = column.getIsSorted();
            return (
                <div
                    className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                    onClick={() => column.toggleSorting(isSorted === "asc")}
                >
                    ID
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
        cell: ({ getValue }) => <span className="text-white font-medium">{`#${getValue()}`}</span>,
    },
    {
        accessorKey: "liquidityUSD",
        header: ({ column }) => {
            const isSorted = column.getIsSorted();
            return (
                <div
                    className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group"
                    onClick={() => column.toggleSorting(isSorted === "asc")}
                >
                    Liquidity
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
        cell: ({ getValue }) => {
            const liquidityValue = getValue() as number;
            // Format using toLocaleString for full US currency style
            const formattedLiquidity = liquidityValue.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
            return <span className="text-zinc-400">{formattedLiquidity}</span>;
        },
    },
    {
        accessorKey: "feesUSD",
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
        cell: ({ getValue }) => {
            const feesValue = getValue() as number;
            // Format using toLocaleString for full US currency style
            const formattedFees = feesValue.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
            return <span className="text-zinc-400">{formattedFees}</span>;
        },
    },
    {
        accessorKey: "outOfRange",
        header: ({ column }) => {
            const isSorted = column.getIsSorted();
            return (
                <div
                    className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group min-w-[110px]"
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
        cell: ({ getValue }) => {
            const outOfRange = getValue();
            return (
                <span
                    className={`px-2 py-1 rounded-full text-xs whitespace-nowrap ${
                        outOfRange ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500"
                    }`}
                >
                    {outOfRange ? "Out of Range" : "In Range"}
                </span>
            );
        },
    },
    {
        accessorKey: "range",
        header: ({ column }) => {
            const isSorted = column.getIsSorted();
            return (
                <div
                    className="flex items-center cursor-pointer text-left font-medium text-zinc-400 group min-w-[150px]"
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
        cell: ({ getValue }) => <span className="text-zinc-400 whitespace-nowrap">{getValue() as string}</span>,
    },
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
        cell: ({ getValue }) => {
            const aprValue = getValue() as number;
            // Ensure two decimal places for APR percentage
            const formattedAPR = aprValue.toFixed(2);
            return <span className="text-zinc-400">{`${formattedAPR}%`}</span>;
        },
    },
    {
        id: "actions",
        header: () => <div className="text-right font-medium text-zinc-400">Actions</div>,
        cell: ({ row }) => {
            const position = row.original;
            return (
                <div className="flex justify-end">
                    <Button
                        variant="outline"
                        size="sm"
                        className="bg-zinc-800 hover:bg-zinc-700 text-primary-button rounded-lg text-xs"
                        onClick={(e) => {
                            // Prevent the row click event from firing
                            e.stopPropagation();

                            // Simulate a click on the row
                            const rowElement = e.currentTarget.closest("tr");
                            if (rowElement) {
                                // Create and dispatch a click event on the row
                                const clickEvent = new MouseEvent("click", {
                                    bubbles: true,
                                    cancelable: true,
                                    view: window,
                                });
                                rowElement.dispatchEvent(clickEvent);
                            }
                        }}
                    >
                        <Settings className="h-3 w-3 mr-1" />
                        Manage
                    </Button>
                </div>
            );
        },
    },
];
