import React from 'react';

// Card variants for different use cases
type CardVariant = 'default' | 'elevated' | 'outlined' | 'glass' | 'gradient' | 'interactive';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: CardVariant;
    hover?: boolean;
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

const cardVariants: Record<CardVariant, string> = {
    default: `
        bg-white/80 dark:bg-slate-900/80
        backdrop-blur-xl backdrop-saturate-150
        border border-white/50 dark:border-slate-700/50
        shadow-lg shadow-slate-200/40 dark:shadow-slate-900/40
    `,
    elevated: `
        bg-white/90 dark:bg-slate-900/90
        backdrop-blur-xl backdrop-saturate-150
        border border-white/60 dark:border-slate-800
        shadow-xl shadow-slate-300/50 dark:shadow-slate-900/50
    `,
    outlined: `
        bg-white/50 dark:bg-slate-900/50
        backdrop-blur-md
        border-2 border-slate-200/70 dark:border-slate-700
    `,
    glass: `
        bg-white/60 dark:bg-slate-900/60
        backdrop-blur-2xl backdrop-saturate-200
        border border-white/30 dark:border-slate-700/30
        shadow-2xl shadow-slate-200/30 dark:shadow-slate-900/30
    `,
    gradient: `
        bg-gradient-to-br from-white/90 via-slate-50/80 to-white/70
        dark:from-slate-900/90 dark:via-slate-800/80 dark:to-slate-900/70
        backdrop-blur-xl
        border border-white/50 dark:border-slate-700/50
        shadow-xl
    `,
    interactive: `
        bg-white/80 dark:bg-slate-900/80
        backdrop-blur-xl backdrop-saturate-150
        border border-white/50 dark:border-slate-800
        shadow-lg shadow-slate-200/40 dark:shadow-slate-900/40
        cursor-pointer
        hover:shadow-2xl hover:shadow-amber-500/20
        hover:border-amber-400/50 dark:hover:border-amber-500/50
        hover:bg-white/90 dark:hover:bg-slate-900/90
        hover:-translate-y-1
        transition-all duration-300 ease-out
    `,
};

const paddingSizes = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className = '', variant = 'default', hover = false, padding, children, ...props }, ref) => {
        const hoverStyles = hover && variant !== 'interactive'
            ? 'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 ease-out cursor-pointer'
            : '';

        return (
            <div
                ref={ref}
                className={`
                    rounded-2xl
                    ${cardVariants[variant].replace(/\s+/g, ' ').trim()}
                    ${hoverStyles}
                    ${padding ? paddingSizes[padding] : ''}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {children}
            </div>
        );
    }
);

Card.displayName = 'Card';

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    actions?: React.ReactNode;
}>(
    ({ className = '', actions, children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex flex-col space-y-1.5 p-6 pb-4
                ${actions ? 'flex-row items-start justify-between' : ''}
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            <div className="flex-1">{children}</div>
            {actions && (
                <div className="flex items-center gap-2 ml-4">
                    {actions}
                </div>
            )}
        </div>
    )
);

CardHeader.displayName = 'CardHeader';

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement> & {
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}>(
    ({ className = '', as: Component = 'h3', ...props }, ref) => (
        <Component
            ref={ref}
            className={`
                text-xl font-semibold leading-tight tracking-tight
                text-slate-900 dark:text-slate-50
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

CardTitle.displayName = 'CardTitle';

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
    ({ className = '', ...props }, ref) => (
        <p
            ref={ref}
            className={`
                text-sm text-slate-500 dark:text-slate-400
                leading-relaxed
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

CardDescription.displayName = 'CardDescription';

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className = '', ...props }, ref) => (
        <div
            ref={ref}
            className={`p-6 pt-0 ${className}`}
            {...props}
        />
    )
);

CardContent.displayName = 'CardContent';

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    divided?: boolean;
}>(
    ({ className = '', divided = false, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex items-center gap-3 p-6 pt-4
                ${divided ? 'border-t border-slate-200 dark:border-slate-800 mt-2' : ''}
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

CardFooter.displayName = 'CardFooter';

// Additional Card components for common patterns

export const CardImage = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    src: string;
    alt?: string;
    aspectRatio?: 'video' | 'square' | 'portrait';
    overlay?: boolean;
}>(
    ({ className = '', src, alt = '', aspectRatio = 'video', overlay = false, children, ...props }, ref) => {
        const aspectRatios = {
            video: 'aspect-video',
            square: 'aspect-square',
            portrait: 'aspect-[3/4]',
        };

        return (
            <div
                ref={ref}
                className={`
                    relative overflow-hidden rounded-t-2xl
                    ${aspectRatios[aspectRatio]}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                <img
                    src={src}
                    alt={alt}
                    className="absolute inset-0 h-full w-full object-cover"
                />
                {overlay && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                )}
                {children && (
                    <div className="absolute inset-0 flex items-end p-6">
                        {children}
                    </div>
                )}
            </div>
        );
    }
);

CardImage.displayName = 'CardImage';

// Stat Card variant for dashboard metrics
export const StatCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    label: string;
    value: string | number;
    change?: {
        value: number;
        trend: 'up' | 'down' | 'neutral';
    };
    icon?: React.ReactNode;
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}>(
    ({ className = '', label, value, change, icon, variant = 'default', ...props }, ref) => {
        const variantStyles = {
            default: 'bg-white dark:bg-slate-900',
            primary: 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200/50',
            success: 'bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-200/50',
            warning: 'bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200/50',
            danger: 'bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200/50',
        };

        const iconVariantStyles = {
            default: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
            primary: 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400',
            success: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400',
            warning: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/50 dark:text-yellow-400',
            danger: 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400',
        };

        const trendColors = {
            up: 'text-emerald-600 dark:text-emerald-400',
            down: 'text-red-600 dark:text-red-400',
            neutral: 'text-slate-500 dark:text-slate-400',
        };

        return (
            <div
                ref={ref}
                className={`
                    rounded-2xl border border-slate-200 dark:border-slate-800
                    p-6 shadow-sm
                    ${variantStyles[variant]}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {label}
                        </p>
                        <p className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                            {value}
                        </p>
                        {change && (
                            <div className={`flex items-center gap-1 text-sm font-medium ${trendColors[change.trend]}`}>
                                {change.trend === 'up' && (
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                    </svg>
                                )}
                                {change.trend === 'down' && (
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                    </svg>
                                )}
                                <span>{change.value > 0 ? '+' : ''}{change.value}%</span>
                            </div>
                        )}
                    </div>
                    {icon && (
                        <div className={`
                            p-3 rounded-xl
                            ${iconVariantStyles[variant]}
                        `.replace(/\s+/g, ' ').trim()}>
                            {icon}
                        </div>
                    )}
                </div>
            </div>
        );
    }
);

StatCard.displayName = 'StatCard';
