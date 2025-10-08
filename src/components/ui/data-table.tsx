import * as React from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    searchColumn?: string;
    searchValue?: string;
    onTableCreated?: (table: any) => void;
    initialSorting?: SortingState;
}

export function DataTable<TData, TValue>({
    columns,
    data,
    searchColumn,
    searchValue,
    onTableCreated,
    initialSorting,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = React.useState<SortingState>(initialSorting || []);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState({});
    const [pagination, setPagination] = React.useState({
        pageIndex: 0,
        pageSize: 5,
    });

    // Set search filter when searchValue changes (including when it's cleared)
    React.useEffect(() => {
        if (searchColumn) {
            if (searchValue && searchValue.trim() !== "") {
                // Apply filter when searchValue is not empty
                setColumnFilters((prev) => {
                    const newFilters = prev.filter((filter) => filter.id !== searchColumn);
                    return [
                        ...newFilters,
                        {
                            id: searchColumn,
                            value: searchValue,
                        },
                    ];
                });
            } else {
                // Remove the filter when searchValue is empty
                setColumnFilters((prev) => prev.filter((filter) => filter.id !== searchColumn));
            }

            // Reset to first page when search changes
            setPagination((prev) => ({
                ...prev,
                pageIndex: 0,
            }));
        }
    }, [searchColumn, searchValue]);

    // Reset pagination when data changes substantially
    React.useEffect(() => {
        if (data.length > 0) {
            setPagination((prev) => ({
                ...prev,
                pageIndex: 0,
            }));
        }
    }, [data.length]);

    const table = useReactTable({
        data,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination,
        },
    });

    // Provide the table instance to the parent component
    React.useEffect(() => {
        if (onTableCreated) {
            onTableCreated(table);
        }
    }, [table, onTableCreated]);

    // Available page sizes
    const pageSizes = [5, 10, 20, 50];

    // Calculate the range of items being displayed
    const filteredRowsLength = table.getFilteredRowModel().rows.length;
    const startRow = filteredRowsLength === 0 
        ? 0 
        : pagination.pageIndex * pagination.pageSize + 1;
    const endRow = Math.min(
        (pagination.pageIndex + 1) * pagination.pageSize,
        filteredRowsLength
    );

    return (
        <div className="space-y-4">
            <div className="rounded-xl overflow-hidden border border-zinc-800/50 bg-card">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="border-b border-zinc-800/30 hover:bg-transparent">
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id} className="text-zinc-400 font-medium">
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                    className="border-b border-zinc-800/30 hover:bg-zinc-800/10"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center text-zinc-500">
                                    {columnFilters.length > 0 ? "No positions match your filters" : "No positions found"}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Only show pagination if there are rows */}
            {filteredRowsLength > 0 && (
                <div className="flex items-center justify-between space-x-2">
                    <div className="text-sm text-zinc-500 hidden md:block">
                        {filteredRowsLength > 0 
                            ? `Showing ${startRow} to ${endRow} of ${filteredRowsLength}` 
                            : "No positions found"}
                    </div>
                    <div className="flex items-center space-x-2 flex-1 md:flex-none justify-end">
                        <Button
                            variant="outline"
                            className="bg-transparent border border-zinc-800 text-zinc-400 text-sm px-4 py-1 h-8"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Previous
                        </Button>

                        <div className="flex items-center">
                            {table.getPageCount() <= 5 ? (
                                // Show all page buttons if 5 or fewer pages
                                Array.from({ length: table.getPageCount() }).map((_, i) => (
                                    <Button
                                        key={i}
                                        variant={i === table.getState().pagination.pageIndex ? "default" : "outline"}
                                        className={`mx-0.5 text-sm px-3 py-1 h-8 ${
                                            i === table.getState().pagination.pageIndex
                                                ? "bg-zinc-800 text-white"
                                                : "bg-transparent border border-zinc-800 text-zinc-400"
                                        }`}
                                        onClick={() => table.setPageIndex(i)}
                                    >
                                        {i + 1}
                                    </Button>
                                ))
                            ) : (
                                // Show first, current, last and ellipses for many pages
                                <>
                                    <Button
                                        variant={0 === table.getState().pagination.pageIndex ? "default" : "outline"}
                                        className={`mx-0.5 text-sm px-3 py-1 h-8 ${
                                            0 === table.getState().pagination.pageIndex
                                                ? "bg-zinc-800 text-white"
                                                : "bg-transparent border border-zinc-800 text-zinc-400"
                                        }`}
                                        onClick={() => table.setPageIndex(0)}
                                    >
                                        1
                                    </Button>

                                    {table.getState().pagination.pageIndex > 1 && (
                                        <span className="text-zinc-500 mx-1">...</span>
                                    )}

                                    {table.getState().pagination.pageIndex > 0 && 
                                     table.getState().pagination.pageIndex < table.getPageCount() - 1 && (
                                        <Button
                                            variant="default"
                                            className="mx-0.5 text-sm px-3 py-1 h-8 bg-zinc-800 text-white"
                                            disabled
                                        >
                                            {table.getState().pagination.pageIndex + 1}
                                        </Button>
                                    )}

                                    {table.getState().pagination.pageIndex < table.getPageCount() - 2 && (
                                        <span className="text-zinc-500 mx-1">...</span>
                                    )}

                                    <Button
                                        variant={
                                            table.getPageCount() - 1 === table.getState().pagination.pageIndex ? "default" : "outline"
                                        }
                                        className={`mx-0.5 text-sm px-3 py-1 h-8 ${
                                            table.getPageCount() - 1 === table.getState().pagination.pageIndex
                                                ? "bg-zinc-800 text-white"
                                                : "bg-transparent border border-zinc-800 text-zinc-400"
                                        }`}
                                        onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                                    >
                                        {table.getPageCount()}
                                    </Button>
                                </>
                            )}
                        </div>

                        <Button
                            variant="outline"
                            className="bg-transparent border border-zinc-800 text-zinc-400 text-sm px-4 py-1 h-8"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Next
                        </Button>

                        <Select
                            value={table.getState().pagination.pageSize.toString()}
                            onValueChange={(value) => {
                                table.setPageSize(Number(value));
                            }}
                        >
                            <SelectTrigger className="bg-transparent border border-zinc-800 text-zinc-400 text-sm px-4 py-1 h-8 w-[110px]">
                                <SelectValue placeholder={table.getState().pagination.pageSize} />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border border-zinc-800 text-white">
                                {pageSizes.map(pageSize => (
                                    <SelectItem key={pageSize} value={pageSize.toString()} className="hover:bg-zinc-800">
                                        {pageSize} per page
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            )}
        </div>
    );
}
