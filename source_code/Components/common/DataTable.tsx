import React, { useState, useMemo } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import LoadingState from './LoadingState';
import EmptyState from './EmptyState';

export interface Column<T> {
    key: string;
    header: string;
    sortable?: boolean;
    searchable?: boolean;
    render?: (row: T) => React.ReactNode;
    className?: string;
    headerClassName?: string;
}

export interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    loading?: boolean;
    emptyMessage?: string;
    emptyAction?: {
        label: string;
        onClick: () => void;
    };
    onRowClick?: (row: T) => void;
    rowClassName?: (row: T) => string;
    showSearch?: boolean;
    searchPlaceholder?: string;
    className?: string;
    rowKeyExtractor?: (row: T) => string | number;
}

type SortConfig = {
    key: string;
    direction: 'asc' | 'desc';
} | null;

/**
 * DataTable - A powerful, reusable table component with sorting and filtering
 *
 * Features:
 * - Column-based sorting (ascending/descending)
 * - Global search across all searchable columns
 * - Custom cell rendering
 * - Loading and empty states
 * - Row click handlers
 * - Responsive design
 * - Type-safe with generics
 *
 * @example
 * ```tsx
 * <DataTable
 *   data={drivers}
 *   columns={[
 *     { key: 'name', header: 'Name', sortable: true, searchable: true },
 *     { key: 'employeeId', header: 'Employee ID', sortable: true },
 *     {
 *       key: 'status',
 *       header: 'Status',
 *       render: (row) => <StatusBadge status={row.status} />
 *     }
 *   ]}
 *   loading={isLoading}
 *   onRowClick={(driver) => navigate(`/drivers/${driver.id}`)}
 *   emptyAction={{ label: "Add Driver", onClick: () => setDialogOpen(true) }}
 * />
 * ```
 */
function DataTable<T extends Record<string, any>>({
    data,
    columns,
    loading = false,
    emptyMessage = 'No data found',
    emptyAction,
    onRowClick,
    rowClassName,
    showSearch = true,
    searchPlaceholder = 'Search...',
    className,
    rowKeyExtractor = (row) => row.id,
}: DataTableProps<T>) {
    const [sortConfig, setSortConfig] = useState<SortConfig>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Handle sorting
    const handleSort = (key: string) => {
        setSortConfig((current) => {
            if (current?.key === key) {
                if (current.direction === 'asc') {
                    return { key, direction: 'desc' };
                } else {
                    return null; // Remove sort
                }
            }
            return { key, direction: 'asc' };
        });
    };

    // Process data: search + sort
    const processedData = useMemo(() => {
        let filtered = [...data];

        // Search
        if (searchTerm) {
            const searchableColumns = columns.filter((col) => col.searchable !== false);
            filtered = filtered.filter((row) =>
                searchableColumns.some((col) => {
                    const value = row[col.key];
                    return value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
                })
            );
        }

        // Sort
        if (sortConfig) {
            filtered.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];

                if (aValue === bValue) return 0;

                let comparison = 0;
                if (aValue === null || aValue === undefined) {
                    comparison = 1;
                } else if (bValue === null || bValue === undefined) {
                    comparison = -1;
                } else if (typeof aValue === 'string' && typeof bValue === 'string') {
                    comparison = aValue.localeCompare(bValue);
                } else {
                    comparison = aValue > bValue ? 1 : -1;
                }

                return sortConfig.direction === 'asc' ? comparison : -comparison;
            });
        }

        return filtered;
    }, [data, searchTerm, sortConfig, columns]);

    // Render sort icon
    const getSortIcon = (columnKey: string) => {
        if (sortConfig?.key !== columnKey) {
            return <ArrowUpDown className="h-4 w-4 opacity-50" />;
        }
        return sortConfig.direction === 'asc' ? (
            <ArrowUp className="h-4 w-4" />
        ) : (
            <ArrowDown className="h-4 w-4" />
        );
    };

    if (loading) {
        return <LoadingState message="Loading data..." />;
    }

    return (
        <div className={cn('space-y-4', className)}>
            {/* Search */}
            {showSearch && data.length > 0 && (
                <div className="flex items-center gap-2">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder={searchPlaceholder}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    {searchTerm && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSearchTerm('')}
                        >
                            Clear
                        </Button>
                    )}
                </div>
            )}

            {/* Table */}
            {processedData.length === 0 ? (
                <EmptyState
                    title={searchTerm ? 'No results found' : emptyMessage}
                    description={
                        searchTerm
                            ? 'Try adjusting your search terms'
                            : 'Get started by adding new data'
                    }
                    action={!searchTerm ? emptyAction : undefined}
                />
            ) : (
                <div className="rounded-lg border bg-white dark:bg-gray-800 overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {columns.map((column) => (
                                    <TableHead
                                        key={column.key}
                                        className={cn(column.headerClassName)}
                                    >
                                        {column.sortable !== false ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleSort(column.key)}
                                                className="-ml-3 h-8 data-[state=open]:bg-accent"
                                            >
                                                {column.header}
                                                {getSortIcon(column.key)}
                                            </Button>
                                        ) : (
                                            column.header
                                        )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {processedData.map((row) => (
                                <TableRow
                                    key={rowKeyExtractor(row)}
                                    onClick={() => onRowClick?.(row)}
                                    className={cn(
                                        onRowClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700',
                                        rowClassName?.(row)
                                    )}
                                >
                                    {columns.map((column) => (
                                        <TableCell
                                            key={column.key}
                                            className={cn(column.className)}
                                        >
                                            {column.render
                                                ? column.render(row)
                                                : row[column.key]}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Results count */}
            {processedData.length > 0 && (
                <div className="text-sm text-gray-500">
                    Showing {processedData.length} of {data.length} results
                    {searchTerm && ` for "${searchTerm}"`}
                </div>
            )}
        </div>
    );
}

export default DataTable;
