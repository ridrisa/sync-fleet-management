import React from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActionButtonGroupProps {
    onCancel?: () => void;
    onSubmit?: () => void;
    cancelLabel?: string;
    submitLabel?: string;
    isLoading?: boolean;
    submitDisabled?: boolean;
    cancelDisabled?: boolean;
    submitVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    cancelVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    submitClassName?: string;
    cancelClassName?: string;
    className?: string;
    showCancel?: boolean;
    additionalButtons?: React.ReactNode;
}

/**
 * ActionButtonGroup - A standardized footer button group for dialogs and forms
 *
 * Features:
 * - Consistent button layout and styling
 * - Loading state with spinner
 * - Customizable labels and variants
 * - Support for additional buttons
 *
 * @example
 * ```tsx
 * <ActionButtonGroup
 *   onCancel={() => setIsOpen(false)}
 *   onSubmit={handleSubmit}
 *   submitLabel="Save Changes"
 *   isLoading={isSaving}
 *   submitDisabled={!isValid}
 * />
 * ```
 */
const ActionButtonGroup: React.FC<ActionButtonGroupProps> = ({
    onCancel,
    onSubmit,
    cancelLabel = 'Cancel',
    submitLabel = 'Submit',
    isLoading = false,
    submitDisabled = false,
    cancelDisabled = false,
    submitVariant = 'default',
    cancelVariant = 'outline',
    submitClassName,
    cancelClassName,
    className,
    showCancel = true,
    additionalButtons,
}) => {
    return (
        <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}>
            {showCancel && onCancel && (
                <Button
                    type="button"
                    variant={cancelVariant}
                    onClick={onCancel}
                    disabled={cancelDisabled || isLoading}
                    className={cancelClassName}
                >
                    {cancelLabel}
                </Button>
            )}
            {additionalButtons}
            {onSubmit && (
                <Button
                    type="button"
                    variant={submitVariant}
                    onClick={onSubmit}
                    disabled={submitDisabled || isLoading}
                    className={cn('bg-amber-600 hover:bg-amber-700', submitClassName)}
                >
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {submitLabel}
                </Button>
            )}
        </div>
    );
};

export default ActionButtonGroup;
