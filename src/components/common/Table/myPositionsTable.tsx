import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { usePositionFilterStore } from '@/state/positionFilterStore';
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table';
import { ChevronDown } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingState } from './loadingState';
import { PositionsStatus } from '@/types/position-filter-status';

interface MyPositionsTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    selectedRow?: number;
    action?: (args?: any) => void;
    defaultSortingID?: string;
    link?: string;
    showPagination?: boolean;
    searchID?: string;
    loading?: boolean;
}

const MyPositionsTable = <TData, TValue>({
    columns,
    data,
    selectedRow,
    action,
    link,
    defaultSortingID,
    loading,
}: MyPositionsTableProps<TData, TValue>) => {
    const [sorting, setSorting] = useState<SortingState>(
        defaultSortingID ? [{ id: defaultSortingID, desc: true }] : []
    );
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const navigate = useNavigate();

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onSortingChange: setSorting,
        getSortedRowModel: getSortedRowModel(),
        onColumnFiltersChange: setColumnFilters,
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            sorting,
            columnFilters,
        },
    });

    const renderPositions = useCallback(() => {
        return table.getRowModel().rows.map((row: any) => {
            const isSelected = Number(selectedRow) === Number(row.original.id);
            return (
                <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className={`
                        ${isSelected ? 'bg-zinc-800' : 'bg-transparent'} 
                        ${(action || link) && 'cursor-pointer'} 
                        ${action || link ? 'hover:bg-zinc-800/50' : 'hover:bg-transparent'}
                    `}
                    onClick={() => {
                        if (action) {
                            action(row.original.id);
                        } else if (link) {
                            navigate(`/${link}/${row.original.id}`);
                        }
                    }}
                >
                    {row.getVisibleCells().map((cell: any) => (
                        <TableCell 
                            key={cell.id} 
                            className={`${cell.column.id === 'actions' ? 'text-right' : 'text-left'} py-3`}
                        >
                            {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                            )}
                        </TableCell>
                    ))}
                </TableRow>
            );
        });
    },
    [
        action,
        link,
        selectedRow,
        table,
        navigate,
    ]
    );

    if (loading) return <LoadingState />;

    return (
        <>
            <div className="w-full overflow-auto">
                <Table className="w-full min-w-[650px]">
                    <TableHeader className="[&_tr]:border-b [&_tr]:border-zinc-800/30">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow
                                key={headerGroup.id}
                                className="hover:bg-transparent"
                            >
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className={`rounded-xl text-zinc-400 font-medium [&_svg]:mt-auto ${
                                            header.id === 'actions' ? 'text-right' : 'text-left'
                                        }`}
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef.header,
                                                  header.getContext()
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody className="[&_tr]:border-b [&_tr]:border-zinc-800/30">
                        {table.getRowModel().rows?.length === 0 ? (
                            <TableRow className="hover:bg-transparent h-full border-0">
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-zinc-500"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        ) : (
                            renderPositions()
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
};

export default MyPositionsTable;
