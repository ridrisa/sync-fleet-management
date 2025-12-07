import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export interface DialogWrapperProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    showHeader?: boolean;
    showFooter?: boolean;
    className?: string;
    contentClassName?: string;
}

const sizeClasses = {
    sm: 'sm:max-w-[425px]',
    md: 'sm:max-w-[500px]',
    lg: 'sm:max-w-[600px]',
    xl: 'sm:max-w-[800px]',
    '2xl': 'sm:max-w-2xl',
};

/**
 * DialogWrapper - A standardized dialog component with consistent styling and behavior
 *
 * Features:
 * - Consistent open/onOpenChange prop interface
 * - Standard header with title and optional description
 * - Configurable size presets
 * - Optional footer section
 * - Responsive and scrollable content
 *
 * @example
 * ```tsx
 * <DialogWrapper
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   title="Add New Driver"
 *   description="Fill in the driver details below"
 *   size="lg"
 *   footer={
 *     <ActionButtonGroup
 *       onCancel={() => setIsOpen(false)}
 *       onSubmit={handleSubmit}
 *       submitLabel="Add Driver"
 *       isLoading={isSaving}
 *     />
 *   }
 * >
 *   <div className="grid gap-4 py-4">
 *     {/* Form fields here *\/}
 *   </div>
 * </DialogWrapper>
 * ```
 */
const DialogWrapper: React.FC<DialogWrapperProps> = ({
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    size = 'md',
    showHeader = true,
    showFooter = true,
    className,
    contentClassName,
}) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    sizeClasses[size],
                    'max-h-[90vh] overflow-y-auto',
                    contentClassName
                )}
            >
                {showHeader && (
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        {description && <DialogDescription>{description}</DialogDescription>}
                    </DialogHeader>
                )}
                <div className={className}>{children}</div>
                {showFooter && footer && <DialogFooter>{footer}</DialogFooter>}
            </DialogContent>
        </Dialog>
    );
};

export default DialogWrapper;
