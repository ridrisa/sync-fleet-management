import React from 'react';

type ProgressVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'gradient';
type ProgressSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    variant?: ProgressVariant;
    size?: ProgressSize;
    showValue?: boolean;
    animated?: boolean;
    striped?: boolean;
    label?: string;
}

const progressVariants: Record<ProgressVariant, string> = {
    default: 'bg-slate-500',
    primary: 'bg-amber-500',
    success: 'bg-emerald-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500',
    gradient: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500',
};

const progressSizes: Record<ProgressSize, string> = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
};

const trackSizes: Record<ProgressSize, string> = {
    xs: 'h-1',
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
};

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
    ({
        className = '',
        value = 0,
        max = 100,
        variant = 'primary',
        size = 'md',
        showValue = false,
        animated = false,
        striped = false,
        label,
        ...props
    }, ref) => {
        const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

        return (
            <div ref={ref} className={`w-full ${className}`} {...props}>
                {(label || showValue) && (
                    <div className="flex justify-between items-center mb-2">
                        {label && (
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                {label}
                            </span>
                        )}
                        {showValue && (
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {Math.round(percentage)}%
                            </span>
                        )}
                    </div>
                )}

                <div className={`
                    relative w-full overflow-hidden rounded-full
                    bg-slate-200 dark:bg-slate-700
                    ${trackSizes[size]}
                `.replace(/\s+/g, ' ').trim()}>
                    <div
                        className={`
                            h-full rounded-full
                            transition-all duration-500 ease-out
                            ${progressVariants[variant]}
                            ${progressSizes[size]}
                            ${animated ? 'animate-pulse' : ''}
                            ${striped ? 'bg-[length:1rem_1rem] bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)]' : ''}
                        `.replace(/\s+/g, ' ').trim()}
                        style={{ width: `${percentage}%` }}
                        role="progressbar"
                        aria-valuenow={value}
                        aria-valuemin={0}
                        aria-valuemax={max}
                    />
                </div>
            </div>
        );
    }
);

Progress.displayName = "Progress";

// Circular Progress variant
export const CircularProgress = React.forwardRef<SVGSVGElement, {
    value?: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    variant?: ProgressVariant;
    showValue?: boolean;
    className?: string;
}>(({
    value = 0,
    max = 100,
    size = 80,
    strokeWidth = 8,
    variant = 'primary',
    showValue = true,
    className = '',
}, ref) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (percentage / 100) * circumference;

    const colorVariants: Record<ProgressVariant, string> = {
        default: 'stroke-slate-500',
        primary: 'stroke-amber-500',
        success: 'stroke-emerald-500',
        warning: 'stroke-yellow-500',
        danger: 'stroke-red-500',
        gradient: 'stroke-amber-500', // Gradient not supported for circular, fallback to primary
    };

    return (
        <div className={`relative inline-flex ${className}`}>
            <svg
                ref={ref}
                width={size}
                height={size}
                className="transform -rotate-90"
            >
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    className="stroke-slate-200 dark:stroke-slate-700"
                />
                {/* Progress circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className={`
                        ${colorVariants[variant]}
                        transition-all duration-500 ease-out
                    `.replace(/\s+/g, ' ').trim()}
                />
            </svg>
            {showValue && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                        {Math.round(percentage)}%
                    </span>
                </div>
            )}
        </div>
    );
});

CircularProgress.displayName = "CircularProgress";

// Multi-segment progress (for showing multiple values)
export const MultiProgress = React.forwardRef<HTMLDivElement, {
    segments: Array<{
        value: number;
        variant: ProgressVariant;
        label?: string;
    }>;
    max?: number;
    size?: ProgressSize;
    showLegend?: boolean;
    className?: string;
}>(({
    segments,
    max = 100,
    size = 'md',
    showLegend = false,
    className = '',
}, ref) => {
    const total = segments.reduce((acc, seg) => acc + seg.value, 0);
    const normalizedMax = Math.max(max, total);

    const legendColors: Record<ProgressVariant, string> = {
        default: 'bg-slate-500',
        primary: 'bg-amber-500',
        success: 'bg-emerald-500',
        warning: 'bg-yellow-500',
        danger: 'bg-red-500',
        gradient: 'bg-gradient-to-r from-amber-500 to-orange-500',
    };

    return (
        <div ref={ref} className={`w-full ${className}`}>
            <div className={`
                relative w-full overflow-hidden rounded-full
                bg-slate-200 dark:bg-slate-700
                ${trackSizes[size]}
            `.replace(/\s+/g, ' ').trim()}>
                <div className="flex h-full">
                    {segments.map((segment, index) => {
                        const percentage = (segment.value / normalizedMax) * 100;
                        return (
                            <div
                                key={index}
                                className={`
                                    h-full
                                    ${progressVariants[segment.variant]}
                                    ${index === 0 ? 'rounded-l-full' : ''}
                                    ${index === segments.length - 1 ? 'rounded-r-full' : ''}
                                    transition-all duration-500 ease-out
                                `.replace(/\s+/g, ' ').trim()}
                                style={{ width: `${percentage}%` }}
                            />
                        );
                    })}
                </div>
            </div>

            {showLegend && (
                <div className="flex flex-wrap gap-4 mt-3">
                    {segments.map((segment, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <div className={`
                                w-3 h-3 rounded-full
                                ${legendColors[segment.variant]}
                            `.replace(/\s+/g, ' ').trim()} />
                            <span className="text-sm text-slate-600 dark:text-slate-400">
                                {segment.label || `Segment ${index + 1}`}: {segment.value}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
});

MultiProgress.displayName = "MultiProgress";
