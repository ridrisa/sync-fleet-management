import React from 'react';

// Table container with enhanced styling
export const Table = React.forwardRef<
    HTMLTableElement,
    React.HTMLAttributes<HTMLTableElement> & {
        variant?: 'default' | 'striped' | 'bordered';
        size?: 'sm' | 'md' | 'lg';
        stickyHeader?: boolean;
    }
>(({ className = '', variant = 'default', size = 'md', stickyHeader = false, ...props }, ref) => {
    const variantStyles = {
        default: '',
        striped: '[&_tbody_tr:nth-child(even)]:bg-slate-50 dark:[&_tbody_tr:nth-child(even)]:bg-slate-800/50',
        bordered: '[&_th]:border [&_td]:border border-slate-200 dark:border-slate-700',
    };

    const sizeStyles = {
        sm: '[&_th]:py-2 [&_th]:px-3 [&_td]:py-2 [&_td]:px-3 text-xs',
        md: '[&_th]:py-3 [&_th]:px-4 [&_td]:py-3 [&_td]:px-4 text-sm',
        lg: '[&_th]:py-4 [&_th]:px-6 [&_td]:py-4 [&_td]:px-6 text-base',
    };

    return (
        <div className="relative w-full overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <table
                ref={ref}
                className={`
                    w-full caption-bottom
                    ${variantStyles[variant]}
                    ${sizeStyles[size]}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            />
        </div>
    );
});

Table.displayName = "Table";

// Table Header with enhanced styling
export const TableHeader = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', ...props }, ref) => (
    <thead
        ref={ref}
        className={`
            bg-slate-50 dark:bg-slate-800/50
            border-b border-slate-200 dark:border-slate-700
            [&_tr]:border-b-0
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableHeader.displayName = "TableHeader";

// Table Body
export const TableBody = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', ...props }, ref) => (
    <tbody
        ref={ref}
        className={`
            [&_tr:last-child]:border-0
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableBody.displayName = "TableBody";

// Table Footer
export const TableFooter = React.forwardRef<
    HTMLTableSectionElement,
    React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', ...props }, ref) => (
    <tfoot
        ref={ref}
        className={`
            bg-slate-50 dark:bg-slate-800/50
            border-t border-slate-200 dark:border-slate-700
            font-medium
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableFooter.displayName = "TableFooter";

// Table Row with enhanced hover and selection states
export const TableRow = React.forwardRef<
    HTMLTableRowElement,
    React.HTMLAttributes<HTMLTableRowElement> & {
        selected?: boolean;
        clickable?: boolean;
    }
>(({ className = '', selected = false, clickable = false, ...props }, ref) => (
    <tr
        ref={ref}
        className={`
            border-b border-slate-100 dark:border-slate-800
            transition-colors duration-150
            hover:bg-slate-50 dark:hover:bg-slate-800/50
            ${selected ? 'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30' : ''}
            ${clickable ? 'cursor-pointer' : ''}
            data-[state=selected]:bg-amber-50 dark:data-[state=selected]:bg-amber-900/20
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableRow.displayName = "TableRow";

// Table Head cell with sorting capability
export const TableHead = React.forwardRef<
    HTMLTableCellElement,
    React.ThHTMLAttributes<HTMLTableCellElement> & {
        sortable?: boolean;
        sortDirection?: 'asc' | 'desc' | null;
        onSort?: () => void;
    }
>(({ className = '', sortable = false, sortDirection = null, onSort, children, ...props }, ref) => (
    <th
        ref={ref}
        onClick={sortable ? onSort : undefined}
        className={`
            h-12 text-left align-middle
            font-semibold tracking-wide
            text-slate-600 dark:text-slate-300
            uppercase text-xs
            [&:has([role=checkbox])]:pr-0
            ${sortable ? 'cursor-pointer select-none hover:text-slate-900 dark:hover:text-slate-100' : ''}
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    >
        <div className="flex items-center gap-2">
            {children}
            {sortable && (
                <span className="inline-flex flex-col">
                    <svg
                        className={`h-3 w-3 -mb-1 ${sortDirection === 'asc' ? 'text-amber-600' : 'text-slate-300 dark:text-slate-600'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M5 10l5-5 5 5H5z" />
                    </svg>
                    <svg
                        className={`h-3 w-3 ${sortDirection === 'desc' ? 'text-amber-600' : 'text-slate-300 dark:text-slate-600'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path d="M5 10l5 5 5-5H5z" />
                    </svg>
                </span>
            )}
        </div>
    </th>
));

TableHead.displayName = "TableHead";

// Table Cell with enhanced styling
export const TableCell = React.forwardRef<
    HTMLTableCellElement,
    React.TdHTMLAttributes<HTMLTableCellElement> & {
        highlight?: boolean;
    }
>(({ className = '', highlight = false, ...props }, ref) => (
    <td
        ref={ref}
        className={`
            align-middle
            text-slate-700 dark:text-slate-300
            [&:has([role=checkbox])]:pr-0
            ${highlight ? 'font-semibold text-slate-900 dark:text-slate-100' : ''}
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableCell.displayName = "TableCell";

// Table Caption
export const TableCaption = React.forwardRef<
    HTMLTableCaptionElement,
    React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className = '', ...props }, ref) => (
    <caption
        ref={ref}
        className={`
            mt-4 text-sm
            text-slate-500 dark:text-slate-400
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    />
));

TableCaption.displayName = "TableCaption";

// Empty State component for tables
export const TableEmptyState = ({
    icon,
    title = 'No data',
    description = 'There are no items to display.',
    action,
    className = '',
}: {
    icon?: React.ReactNode;
    title?: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}) => (
    <tr>
        <td colSpan={100} className={`py-16 ${className}`}>
            <div className="flex flex-col items-center justify-center text-center">
                {icon && (
                    <div className="mb-4 p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                        {icon}
                    </div>
                )}
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    {title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">
                    {description}
                </p>
                {action}
            </div>
        </td>
    </tr>
);

TableEmptyState.displayName = "TableEmptyState";

// Loading State component for tables
export const TableLoadingState = ({
    rows = 5,
    columns = 4,
    className = '',
}: {
    rows?: number;
    columns?: number;
    className?: string;
}) => (
    <>
        {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex} className={`border-b border-slate-100 dark:border-slate-800 ${className}`}>
                {Array.from({ length: columns }).map((_, colIndex) => (
                    <td key={colIndex} className="py-3 px-4">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                    </td>
                ))}
            </tr>
        ))}
    </>
);

TableLoadingState.displayName = "TableLoadingState";

// Pagination component for tables
export interface TablePaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange?: (itemsPerPage: number) => void;
    className?: string;
}

export const TablePagination = ({
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    className = '',
}: TablePaginationProps) => {
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className={`
            flex flex-col sm:flex-row items-center justify-between gap-4
            px-4 py-3
            border-t border-slate-200 dark:border-slate-700
            bg-slate-50 dark:bg-slate-800/50
            ${className}
        `.replace(/\s+/g, ' ').trim()}>
            <div className="text-sm text-slate-600 dark:text-slate-400">
                Showing <span className="font-medium text-slate-900 dark:text-slate-100">{startItem}</span> to{' '}
                <span className="font-medium text-slate-900 dark:text-slate-100">{endItem}</span> of{' '}
                <span className="font-medium text-slate-900 dark:text-slate-100">{totalItems}</span> results
            </div>

            <div className="flex items-center gap-2">
                {onItemsPerPageChange && (
                    <select
                        value={itemsPerPage}
                        onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                        className={`
                            h-9 px-3 pr-8
                            appearance-none
                            bg-white dark:bg-slate-800
                            border border-slate-200 dark:border-slate-700
                            rounded-lg
                            text-sm text-slate-700 dark:text-slate-300
                            focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500
                        `.replace(/\s+/g, ' ').trim()}
                    >
                        {[10, 25, 50, 100].map((size) => (
                            <option key={size} value={size}>
                                {size} per page
                            </option>
                        ))}
                    </select>
                )}

                <nav className="flex items-center gap-1">
                    <button
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`
                            h-9 w-9 flex items-center justify-center
                            rounded-lg
                            text-slate-600 dark:text-slate-400
                            hover:bg-slate-200 dark:hover:bg-slate-700
                            disabled:opacity-50 disabled:cursor-not-allowed
                            transition-colors duration-150
                        `.replace(/\s+/g, ' ').trim()}
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    {Array.from({ length: Math.min(5, totalPages) }).map((_, index) => {
                        let pageNumber: number;
                        if (totalPages <= 5) {
                            pageNumber = index + 1;
                        } else if (currentPage <= 3) {
                            pageNumber = index + 1;
                        } else if (currentPage >= totalPages - 2) {
                            pageNumber = totalPages - 4 + index;
                        } else {
                            pageNumber = currentPage - 2 + index;
                        }

                        return (
                            <button
                                key={pageNumber}
                                onClick={() => onPageChange(pageNumber)}
                                className={`
                                    h-9 w-9 flex items-center justify-center
                                    rounded-lg
                                    text-sm font-medium
                                    transition-colors duration-150
                                    ${currentPage === pageNumber
                                        ? 'bg-amber-500 text-white shadow-sm'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                    }
                                `.replace(/\s+/g, ' ').trim()}
                            >
                                {pageNumber}
                            </button>
                        );
                    })}

                    <button
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`
                            h-9 w-9 flex items-center justify-center
                            rounded-lg
                            text-slate-600 dark:text-slate-400
                            hover:bg-slate-200 dark:hover:bg-slate-700
                            disabled:opacity-50 disabled:cursor-not-allowed
                            transition-colors duration-150
                        `.replace(/\s+/g, ' ').trim()}
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </nav>
            </div>
        </div>
    );
};

TablePagination.displayName = "TablePagination";
