import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FileQuestion } from 'lucide-react';

export interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: {
        label: string;
        onClick: () => void;
    };
    className?: string;
}

/**
 * EmptyState - A component for displaying empty state messages
 *
 * Features:
 * - Optional custom icon
 * - Title and description
 * - Optional call-to-action button
 * - Consistent styling
 *
 * @example
 * ```tsx
 * <EmptyState
 *   title="No drivers found"
 *   description="Get started by adding your first driver"
 *   action={{
 *     label: "Add Driver",
 *     onClick: () => setIsDialogOpen(true)
 *   }}
 * />
 * ```
 */
const EmptyState: React.FC<EmptyStateProps> = ({
    icon,
    title,
    description,
    action,
    className,
}) => {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center py-12 px-4 text-center',
                className
            )}
        >
            <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6 mb-4">
                {icon || <FileQuestion className="h-12 w-12 text-gray-400" />}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {title}
            </h3>
            {description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-sm">
                    {description}
                </p>
            )}
            {action && (
                <Button
                    onClick={action.onClick}
                    className="bg-amber-600 hover:bg-amber-700"
                >
                    {action.label}
                </Button>
            )}
        </div>
    );
};

export default EmptyState;
