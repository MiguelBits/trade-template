import React from "react";
import { Table } from "@tanstack/react-table";
import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface PositionsDataTableToolbarProps<TData> {
    table: Table<TData>;
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export function PositionsDataTableToolbar<TData>({ table, activeTab, setActiveTab }: PositionsDataTableToolbarProps<TData>) {
    const isFiltered = table.getState().columnFilters.length > 0;
    const searchValue = (table.getColumn("pair")?.getFilterValue() as string) ?? "";

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        table.getColumn("pair")?.setFilterValue(value);

        // Reset to first page when search changes
        if (table.setPageIndex) {
            table.setPageIndex(0);
        }
    };

    const clearSearch = () => {
        table.getColumn("pair")?.setFilterValue("");

        // Reset to first page when search is cleared
        if (table.setPageIndex) {
            table.setPageIndex(0);
        }
    };

    const handleTabChange = (tab: string) => {
        // Only process if the tab is actually changing
        if (tab === activeTab) return;

        // Update the active tab
        setActiveTab(tab);

        // Apply the appropriate filter based on the tab
        const statusColumn = table.getColumn?.("status");
        if (statusColumn) {
            if (tab === "all") {
                statusColumn.setFilterValue("all");
            } else if (tab === "inRange") {
                statusColumn.setFilterValue("In Range");
            } else if (tab === "outOfRange") {
                statusColumn.setFilterValue("Out of Range");
            }
        }

        // Reset to first page when tab changes
        if (table.setPageIndex) {
            table.setPageIndex(0);
        }
    };

    return (
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-4">
            <div className="relative w-full md:w-auto flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <Input
                    placeholder="Search positions..."
                    value={searchValue}
                    onChange={handleSearchChange}
                    className="pl-10 pr-10 bg-transparent border-zinc-800 rounded-lg text-zinc-300"
                />
                {searchValue && (
                    <button onClick={clearSearch} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            <div className="flex items-center">
                <div className="flex space-x-2">
                    <Button
                        variant={activeTab === "all" ? "default" : "outline"}
                        className={`${activeTab === "all" ? "bg-zinc-800 text-primary-button" : "bg-transparent border border-zinc-800 text-zinc-400"} text-sm px-4 py-1 h-8`}
                        onClick={() => handleTabChange("all")}
                    >
                        All
                    </Button>
                    <Button
                        variant={activeTab === "inRange" ? "default" : "outline"}
                        className={`${activeTab === "inRange" ? "bg-zinc-800 text-primary-button" : "bg-transparent border border-zinc-800 text-zinc-400"} text-sm px-4 py-1 h-8`}
                        onClick={() => handleTabChange("inRange")}
                    >
                        In Range
                    </Button>
                    <Button
                        variant={activeTab === "outOfRange" ? "default" : "outline"}
                        className={`${activeTab === "outOfRange" ? "bg-zinc-800 text-primary-button" : "bg-transparent border border-zinc-800 text-zinc-400"} text-sm px-4 py-1 h-8`}
                        onClick={() => handleTabChange("outOfRange")}
                    >
                        Out of Range
                    </Button>
                </div>
            </div>
        </div>
    );
}

interface PositionsDataTableViewOptionsProps<TData> {
    table: Table<TData>;
    refreshPositions?: () => void; // Optional callback to refresh positions data
}

export function PositionsDataTableViewOptions<TData>({ table, refreshPositions }: PositionsDataTableViewOptionsProps<TData>) {
    return (
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="bg-zinc-800 hover:bg-zinc-700 text-primary-button border-zinc-800 text-sm px-4 py-1 h-8">
                        <Filter className="h-4 w-4 mr-2" />
                        View
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="bg-zinc-900 border border-zinc-800 text-white">
                    {table
                        .getAllColumns()
                        .filter((column) => column.getCanHide())
                        .map((column) => {
                            return (
                                <DropdownMenuCheckboxItem
                                    key={column.id}
                                    className="hover:bg-zinc-800"
                                    checked={column.getIsVisible()}
                                    onCheckedChange={(value) => {
                                        column.toggleVisibility(!!value);
                                        if (refreshPositions) refreshPositions();
                                    }}
                                >
                                    {column.id}
                                </DropdownMenuCheckboxItem>
                            );
                        })}
                </DropdownMenuContent>
            </DropdownMenu>

            <div className="text-sm text-zinc-400 hidden md:block">
                Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}-
                {Math.min(
                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                    table.getFilteredRowModel().rows.length,
                )}{" "}
                of {table.getFilteredRowModel().rows.length}
            </div>
        </div>
    );
}
