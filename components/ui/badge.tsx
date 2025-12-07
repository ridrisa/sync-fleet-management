import React from 'react';

type BadgeVariant =
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'outline'
    | 'ghost';

type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    size?: BadgeSize;
    dot?: boolean;
    removable?: boolean;
    onRemove?: () => void;
    icon?: React.ReactNode;
}

const badgeVariants: Record<BadgeVariant, string> = {
    default: `
        bg-slate-100 dark:bg-slate-800
        text-slate-700 dark:text-slate-300
        border-slate-200 dark:border-slate-700
    `,
    primary: `
        bg-amber-100 dark:bg-amber-900/30
        text-amber-700 dark:text-amber-400
        border-amber-200 dark:border-amber-800
    `,
    secondary: `
        bg-slate-100 dark:bg-slate-800
        text-slate-600 dark:text-slate-400
        border-slate-200 dark:border-slate-700
    `,
    success: `
        bg-emerald-100 dark:bg-emerald-900/30
        text-emerald-700 dark:text-emerald-400
        border-emerald-200 dark:border-emerald-800
    `,
    warning: `
        bg-yellow-100 dark:bg-yellow-900/30
        text-yellow-700 dark:text-yellow-400
        border-yellow-200 dark:border-yellow-800
    `,
    danger: `
        bg-red-100 dark:bg-red-900/30
        text-red-700 dark:text-red-400
        border-red-200 dark:border-red-800
    `,
    info: `
        bg-blue-100 dark:bg-blue-900/30
        text-blue-700 dark:text-blue-400
        border-blue-200 dark:border-blue-800
    `,
    outline: `
        bg-transparent
        text-slate-700 dark:text-slate-300
        border-slate-300 dark:border-slate-600
    `,
    ghost: `
        bg-transparent
        text-slate-600 dark:text-slate-400
        border-transparent
    `,
};

const badgeSizes: Record<BadgeSize, string> = {
    xs: 'h-5 px-1.5 text-[10px] gap-1',
    sm: 'h-6 px-2 text-xs gap-1.5',
    md: 'h-7 px-2.5 text-sm gap-1.5',
    lg: 'h-8 px-3 text-sm gap-2',
};

const dotVariants: Record<BadgeVariant, string> = {
    default: 'bg-slate-500',
    primary: 'bg-amber-500',
    secondary: 'bg-slate-400',
    success: 'bg-emerald-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500',
    info: 'bg-blue-500',
    outline: 'bg-slate-500',
    ghost: 'bg-slate-400',
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({
        className = '',
        variant = 'default',
        size = 'sm',
        dot = false,
        removable = false,
        onRemove,
        icon,
        children,
        ...props
    }, ref) => {
        return (
            <span
                ref={ref}
                className={`
                    inline-flex items-center justify-center
                    font-semibold tracking-wide
                    border rounded-full
                    transition-colors duration-150
                    whitespace-nowrap
                    ${badgeVariants[variant].replace(/\s+/g, ' ').trim()}
                    ${badgeSizes[size]}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {dot && (
                    <span className={`
                        w-1.5 h-1.5 rounded-full
                        ${dotVariants[variant]}
                    `.replace(/\s+/g, ' ').trim()} />
                )}

                {icon && !dot && (
                    <span className="flex-shrink-0">{icon}</span>
                )}

                {children}

                {removable && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className={`
                            -mr-1 ml-0.5 p-0.5 rounded-full
                            hover:bg-black/10 dark:hover:bg-white/10
                            transition-colors duration-150
                            focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-current
                        `.replace(/\s+/g, ' ').trim()}
                    >
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </span>
        );
    }
);

Badge.displayName = 'Badge';

// Solid Badge variants (filled backgrounds)
export const SolidBadge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({ variant = 'default', className = '', ...props }, ref) => {
        const solidVariants: Record<BadgeVariant, string> = {
            default: 'bg-slate-600 text-white border-slate-600',
            primary: 'bg-amber-500 text-white border-amber-500',
            secondary: 'bg-slate-500 text-white border-slate-500',
            success: 'bg-emerald-500 text-white border-emerald-500',
            warning: 'bg-yellow-500 text-white border-yellow-500',
            danger: 'bg-red-500 text-white border-red-500',
            info: 'bg-blue-500 text-white border-blue-500',
            outline: 'bg-transparent text-slate-700 border-slate-300',
            ghost: 'bg-transparent text-slate-600 border-transparent',
        };

        return (
            <Badge
                ref={ref}
                variant={variant}
                className={`${solidVariants[variant]} ${className}`}
                {...props}
            />
        );
    }
);

SolidBadge.displayName = 'SolidBadge';

// Status Badge with pulse animation
export const StatusBadge = React.forwardRef<HTMLSpanElement, BadgeProps & {
    status?: 'online' | 'offline' | 'busy' | 'away' | 'idle';
    pulse?: boolean;
}>(
    ({ status = 'online', pulse = true, className = '', children, ...props }, ref) => {
        const statusConfig = {
            online: { color: 'bg-emerald-500', variant: 'success' as BadgeVariant },
            offline: { color: 'bg-slate-400', variant: 'secondary' as BadgeVariant },
            busy: { color: 'bg-red-500', variant: 'danger' as BadgeVariant },
            away: { color: 'bg-yellow-500', variant: 'warning' as BadgeVariant },
            idle: { color: 'bg-slate-400', variant: 'secondary' as BadgeVariant },
        };

        const config = statusConfig[status];

        return (
            <Badge
                ref={ref}
                variant={config.variant}
                className={className}
                {...props}
            >
                <span className="relative flex h-2 w-2">
                    {pulse && status === 'online' && (
                        <span className={`
                            animate-ping absolute inline-flex h-full w-full rounded-full opacity-75
                            ${config.color}
                        `.replace(/\s+/g, ' ').trim()} />
                    )}
                    <span className={`
                        relative inline-flex rounded-full h-2 w-2
                        ${config.color}
                    `.replace(/\s+/g, ' ').trim()} />
                </span>
                {children || status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    }
);

StatusBadge.displayName = 'StatusBadge';

// Counter Badge for notifications
export const CounterBadge = React.forwardRef<HTMLSpanElement, Omit<BadgeProps, 'children'> & {
    count: number;
    max?: number;
    showZero?: boolean;
}>(
    ({ count, max = 99, showZero = false, variant = 'danger', size = 'xs', className = '', ...props }, ref) => {
        if (count === 0 && !showZero) return null;

        const displayCount = count > max ? `${max}+` : count.toString();

        return (
            <SolidBadge
                ref={ref}
                variant={variant}
                size={size}
                className={`min-w-[1.25rem] ${className}`}
                {...props}
            >
                {displayCount}
            </SolidBadge>
        );
    }
);

CounterBadge.displayName = 'CounterBadge';

// Badge Group for displaying multiple badges
export const BadgeGroup = ({
    children,
    max = 5,
    className = '',
}: {
    children: React.ReactNode;
    max?: number;
    className?: string;
}) => {
    const childArray = React.Children.toArray(children);
    const visibleChildren = childArray.slice(0, max);
    const remainingCount = childArray.length - max;

    return (
        <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
            {visibleChildren}
            {remainingCount > 0 && (
                <Badge variant="secondary" size="sm">
                    +{remainingCount}
                </Badge>
            )}
        </div>
    );
};

BadgeGroup.displayName = 'BadgeGroup';
