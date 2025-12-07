import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type StatusVariant =
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'pending'
    | 'active'
    | 'inactive'
    | 'default';

export interface StatusBadgeProps {
    status: string;
    variant?: StatusVariant;
    className?: string;
    icon?: React.ReactNode;
}

const variantStyles: Record<StatusVariant, string> = {
    success: 'bg-green-100 text-green-800 hover:bg-green-100 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200',
    error: 'bg-red-100 text-red-800 hover:bg-red-100 border-red-200',
    info: 'bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200',
    pending: 'bg-orange-100 text-orange-800 hover:bg-orange-100 border-orange-200',
    active: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200',
    inactive: 'bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200',
    default: 'bg-gray-100 text-gray-800 hover:bg-gray-100 border-gray-200',
};

// Map common status strings to variants
const statusVariantMap: Record<string, StatusVariant> = {
    // General statuses
    'active': 'active',
    'inactive': 'inactive',
    'pending': 'pending',
    'approved': 'success',
    'rejected': 'error',
    'completed': 'success',
    'cancelled': 'error',
    'in progress': 'info',
    'success': 'success',
    'failed': 'error',
    'warning': 'warning',

    // Driver statuses
    'pending onboarding': 'pending',
    'on leave': 'warning',
    'offboarding': 'warning',

    // Vehicle statuses
    'in maintenance': 'warning',
    'decommissioned': 'inactive',

    // Workflow statuses
    'pending approval': 'pending',
    'in review': 'info',
};

/**
 * StatusBadge - A flexible badge component for displaying status information
 *
 * Features:
 * - Predefined color schemes for common statuses
 * - Auto-mapping of status strings to appropriate colors
 * - Support for custom icons
 * - Consistent styling across the application
 *
 * @example
 * ```tsx
 * <StatusBadge status="Active" variant="success" />
 * <StatusBadge status="Pending Approval" />  // Auto-mapped to pending variant
 * <StatusBadge status="Custom Status" variant="info" icon={<Icon />} />
 * ```
 */
const StatusBadge: React.FC<StatusBadgeProps> = ({
    status,
    variant,
    className,
    icon,
}) => {
    // Auto-determine variant based on status text if not provided
    const determinedVariant =
        variant || statusVariantMap[status.toLowerCase()] || 'default';

    return (
        <Badge
            variant="outline"
            className={cn(
                'font-medium inline-flex items-center gap-1',
                variantStyles[determinedVariant],
                className
            )}
        >
            {icon && <span className="inline-flex">{icon}</span>}
            {status}
        </Badge>
    );
};

export default StatusBadge;
