import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LoadingStateProps {
    message?: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    spinnerClassName?: string;
    fullScreen?: boolean;
}

const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
};

/**
 * LoadingState - A consistent loading indicator component
 *
 * Features:
 * - Multiple size options
 * - Optional loading message
 * - Full-screen overlay option
 * - Spinning animation
 *
 * @example
 * ```tsx
 * <LoadingState message="Loading data..." />
 * <LoadingState size="lg" fullScreen />
 * <LoadingState size="sm" />
 * ```
 */
const LoadingState: React.FC<LoadingStateProps> = ({
    message = 'Loading...',
    size = 'md',
    className,
    spinnerClassName,
    fullScreen = false,
}) => {
    const content = (
        <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
            <Loader2
                className={cn('animate-spin text-amber-600', sizeClasses[size], spinnerClassName)}
            />
            {message && (
                <p className="text-sm text-gray-600 dark:text-gray-400">{message}</p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
                {content}
            </div>
        );
    }

    return content;
};

export default LoadingState;
