import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'default' | 'pulse' | 'shimmer';
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

const roundedStyles = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
};

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
    ({
        className = '',
        variant = 'shimmer',
        rounded = 'lg',
        ...props
    }, ref) => {
        const baseStyles = `
            bg-slate-200 dark:bg-slate-700
            ${roundedStyles[rounded]}
        `.replace(/\s+/g, ' ').trim();

        const variantStyles = {
            default: '',
            pulse: 'animate-pulse',
            shimmer: `
                relative overflow-hidden
                before:absolute before:inset-0
                before:-translate-x-full
                before:animate-[shimmer_2s_infinite]
                before:bg-gradient-to-r
                before:from-transparent before:via-white/20 before:to-transparent
            `,
        };

        return (
            <div
                ref={ref}
                className={`
                    ${baseStyles}
                    ${variantStyles[variant].replace(/\s+/g, ' ').trim()}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            />
        );
    }
);

Skeleton.displayName = 'Skeleton';

// Text skeleton
export const SkeletonText = ({
    lines = 3,
    className = '',
}: {
    lines?: number;
    className?: string;
}) => (
    <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
            <Skeleton
                key={index}
                className={`h-4 ${index === lines - 1 ? 'w-3/4' : 'w-full'}`}
            />
        ))}
    </div>
);

SkeletonText.displayName = 'SkeletonText';

// Avatar skeleton
export const SkeletonAvatar = ({
    size = 'md',
    className = '',
}: {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
}) => {
    const sizes = {
        sm: 'h-8 w-8',
        md: 'h-10 w-10',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16',
    };

    return <Skeleton className={`${sizes[size]} ${className}`} rounded="full" />;
};

SkeletonAvatar.displayName = 'SkeletonAvatar';

// Card skeleton
export const SkeletonCard = ({
    hasImage = true,
    className = '',
}: {
    hasImage?: boolean;
    className?: string;
}) => (
    <div className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden ${className}`}>
        {hasImage && (
            <Skeleton className="h-48 w-full rounded-none" />
        )}
        <div className="p-6 space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <SkeletonText lines={2} />
            <div className="flex gap-2">
                <Skeleton className="h-9 w-20" rounded="xl" />
                <Skeleton className="h-9 w-20" rounded="xl" />
            </div>
        </div>
    </div>
);

SkeletonCard.displayName = 'SkeletonCard';

// Table skeleton
export const SkeletonTable = ({
    rows = 5,
    columns = 4,
    className = '',
}: {
    rows?: number;
    columns?: number;
    className?: string;
}) => (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden ${className}`}>
        {/* Header */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
            <div className="flex gap-4">
                {Array.from({ length: columns }).map((_, index) => (
                    <Skeleton key={index} className="h-4 flex-1" />
                ))}
            </div>
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
            <div
                key={rowIndex}
                className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 last:border-0"
            >
                <div className="flex gap-4">
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <Skeleton
                            key={colIndex}
                            className={`h-4 flex-1 ${colIndex === 0 ? 'max-w-[150px]' : ''}`}
                        />
                    ))}
                </div>
            </div>
        ))}
    </div>
);

SkeletonTable.displayName = 'SkeletonTable';

// List skeleton
export const SkeletonList = ({
    items = 5,
    showAvatar = true,
    showAction = false,
    className = '',
}: {
    items?: number;
    showAvatar?: boolean;
    showAction?: boolean;
    className?: string;
}) => (
    <div className={`space-y-4 ${className}`}>
        {Array.from({ length: items }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
                {showAvatar && <SkeletonAvatar size="md" />}
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                </div>
                {showAction && <Skeleton className="h-8 w-20" rounded="xl" />}
            </div>
        ))}
    </div>
);

SkeletonList.displayName = 'SkeletonList';

// Form skeleton
export const SkeletonForm = ({
    fields = 4,
    className = '',
}: {
    fields?: number;
    className?: string;
}) => (
    <div className={`space-y-6 ${className}`}>
        {Array.from({ length: fields }).map((_, index) => (
            <div key={index} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full" rounded="xl" />
            </div>
        ))}
        <div className="flex gap-3 pt-2">
            <Skeleton className="h-11 w-32" rounded="xl" />
            <Skeleton className="h-11 w-24" rounded="xl" />
        </div>
    </div>
);

SkeletonForm.displayName = 'SkeletonForm';
