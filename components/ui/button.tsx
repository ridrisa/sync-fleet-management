import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'link' | 'gradient';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon';
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({
        className = '',
        variant = 'primary',
        size = 'md',
        loading = false,
        leftIcon,
        rightIcon,
        children,
        disabled,
        ...props
    }, ref) => {
        const baseStyles = `
            inline-flex items-center justify-center gap-2
            font-semibold tracking-wide
            rounded-xl
            transition-all duration-200 ease-out
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500
            disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed
            active:scale-[0.98]
            select-none
        `.replace(/\s+/g, ' ').trim();

        const variants = {
            default: `
                bg-gradient-to-r from-amber-500 to-amber-600
                text-white
                shadow-md shadow-amber-500/25
                hover:from-amber-600 hover:to-amber-700
                hover:shadow-lg hover:shadow-amber-500/30
                hover:-translate-y-0.5
            `,
            primary: `
                bg-gradient-to-r from-amber-500 to-amber-600
                text-white
                shadow-md shadow-amber-500/25
                hover:from-amber-600 hover:to-amber-700
                hover:shadow-lg hover:shadow-amber-500/30
                hover:-translate-y-0.5
            `,
            secondary: `
                bg-slate-100 dark:bg-slate-800
                text-slate-700 dark:text-slate-200
                border border-slate-200 dark:border-slate-700
                hover:bg-slate-200 dark:hover:bg-slate-700
                hover:border-slate-300 dark:hover:border-slate-600
            `,
            outline: `
                bg-transparent
                text-slate-700 dark:text-slate-200
                border-2 border-slate-200 dark:border-slate-700
                hover:bg-slate-50 dark:hover:bg-slate-800/50
                hover:border-amber-500 dark:hover:border-amber-500
                hover:text-amber-600 dark:hover:text-amber-500
            `,
            ghost: `
                bg-transparent
                text-slate-600 dark:text-slate-300
                hover:bg-slate-100 dark:hover:bg-slate-800
                hover:text-slate-900 dark:hover:text-slate-100
            `,
            destructive: `
                bg-gradient-to-r from-red-500 to-red-600
                text-white
                shadow-md shadow-red-500/25
                hover:from-red-600 hover:to-red-700
                hover:shadow-lg hover:shadow-red-500/30
                hover:-translate-y-0.5
            `,
            success: `
                bg-gradient-to-r from-emerald-500 to-emerald-600
                text-white
                shadow-md shadow-emerald-500/25
                hover:from-emerald-600 hover:to-emerald-700
                hover:shadow-lg hover:shadow-emerald-500/30
                hover:-translate-y-0.5
            `,
            link: `
                bg-transparent
                text-amber-600 dark:text-amber-500
                underline-offset-4
                hover:underline
                hover:text-amber-700 dark:hover:text-amber-400
                p-0 h-auto
            `,
            gradient: `
                bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500
                text-white
                shadow-lg shadow-orange-500/30
                hover:shadow-xl hover:shadow-orange-500/40
                hover:-translate-y-0.5
                bg-[length:200%_100%]
                hover:bg-right
                transition-all duration-500
            `,
        };

        const sizes = {
            xs: 'h-7 px-2.5 text-xs',
            sm: 'h-9 px-3.5 text-sm',
            md: 'h-11 px-5 text-sm',
            lg: 'h-12 px-6 text-base',
            xl: 'h-14 px-8 text-lg',
            icon: 'h-11 w-11 p-0',
        };

        const iconSizes = {
            xs: 'h-3 w-3',
            sm: 'h-3.5 w-3.5',
            md: 'h-4 w-4',
            lg: 'h-5 w-5',
            xl: 'h-6 w-6',
            icon: 'h-5 w-5',
        };

        const LoadingSpinner = () => (
            <svg
                className={`animate-spin ${iconSizes[size]}`}
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
            >
                <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                />
                <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
            </svg>
        );

        return (
            <button
                ref={ref}
                disabled={disabled || loading}
                className={`
                    ${baseStyles}
                    ${(variants[variant] || variants.primary).replace(/\s+/g, ' ').trim()}
                    ${sizes[size] || sizes.md}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {loading ? (
                    <LoadingSpinner />
                ) : leftIcon ? (
                    <span className={iconSizes[size]}>{leftIcon}</span>
                ) : null}

                {children && <span>{children}</span>}

                {!loading && rightIcon && (
                    <span className={iconSizes[size]}>{rightIcon}</span>
                )}
            </button>
        );
    }
);

Button.displayName = 'Button';

// Additional Button variants for common use cases
export const IconButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'size'> & { size?: 'sm' | 'md' | 'lg' }>(
    ({ size = 'md', ...props }, ref) => {
        const iconButtonSizes = {
            sm: 'h-8 w-8',
            md: 'h-10 w-10',
            lg: 'h-12 w-12',
        };

        return (
            <Button
                ref={ref}
                size="icon"
                className={`${iconButtonSizes[size]} rounded-xl`}
                {...props}
            />
        );
    }
);

IconButton.displayName = 'IconButton';

// Button Group component for grouping related actions
export const ButtonGroup = ({
    children,
    className = '',
    orientation = 'horizontal'
}: {
    children: React.ReactNode;
    className?: string;
    orientation?: 'horizontal' | 'vertical';
}) => {
    const orientationStyles = {
        horizontal: 'flex-row [&>button]:rounded-none [&>button:first-child]:rounded-l-xl [&>button:last-child]:rounded-r-xl [&>button:not(:last-child)]:border-r-0',
        vertical: 'flex-col [&>button]:rounded-none [&>button:first-child]:rounded-t-xl [&>button:last-child]:rounded-b-xl [&>button:not(:last-child)]:border-b-0',
    };

    return (
        <div className={`inline-flex ${orientationStyles[orientation]} ${className}`}>
            {children}
        </div>
    );
};

ButtonGroup.displayName = 'ButtonGroup';
