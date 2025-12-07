import React, { useEffect, useCallback } from 'react';

// Dialog sizes
type DialogSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

const dialogSizes: Record<DialogSize, string> = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-full mx-4',
};

export interface DialogProps {
    children: React.ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    size?: DialogSize;
    closeOnOverlayClick?: boolean;
    closeOnEscape?: boolean;
    showCloseButton?: boolean;
}

export const Dialog = ({
    children,
    open,
    onOpenChange,
    size = 'md',
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
}: DialogProps) => {
    const handleEscape = useCallback((event: KeyboardEvent) => {
        if (event.key === 'Escape' && closeOnEscape) {
            onOpenChange(false);
        }
    }, [closeOnEscape, onOpenChange]);

    useEffect(() => {
        if (open) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = '';
        };
    }, [open, handleEscape]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className={`
                    fixed inset-0 z-50
                    bg-slate-900/60 dark:bg-black/70
                    backdrop-blur-sm
                    animate-fade-in
                `.replace(/\s+/g, ' ').trim()}
                onClick={() => closeOnOverlayClick && onOpenChange(false)}
            />

            {/* Dialog Content */}
            <div
                className={`
                    relative z-50 w-full
                    ${dialogSizes[size]}
                    bg-white dark:bg-slate-900
                    rounded-2xl
                    shadow-2xl shadow-slate-900/20 dark:shadow-black/40
                    border border-slate-200 dark:border-slate-800
                    animate-scale-in
                    max-h-[90vh] overflow-hidden
                    flex flex-col
                `.replace(/\s+/g, ' ').trim()}
                role="dialog"
                aria-modal="true"
            >
                {showCloseButton && (
                    <button
                        onClick={() => onOpenChange(false)}
                        className={`
                            absolute top-4 right-4 z-10
                            p-2 rounded-xl
                            text-slate-400 dark:text-slate-500
                            hover:text-slate-600 dark:hover:text-slate-300
                            hover:bg-slate-100 dark:hover:bg-slate-800
                            transition-colors duration-150
                            focus:outline-none focus:ring-2 focus:ring-amber-500/50
                        `.replace(/\s+/g, ' ').trim()}
                        aria-label="Close dialog"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
                {children}
            </div>
        </div>
    );
};

Dialog.displayName = 'Dialog';

// Dialog Content wrapper
export const DialogContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className = '', children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex-1 overflow-y-auto
                px-6 py-4
                scrollbar-thin
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
        </div>
    )
);

DialogContent.displayName = 'DialogContent';

// Dialog Header with gradient accent
export const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    icon?: React.ReactNode;
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}>(
    ({ className = '', icon, variant = 'default', children, ...props }, ref) => {
        const iconVariants = {
            default: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
            primary: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
            success: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
            warning: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400',
            danger: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
        };

        return (
            <div
                ref={ref}
                className={`
                    flex items-start gap-4
                    px-6 pt-6 pb-4
                    border-b border-slate-100 dark:border-slate-800
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {icon && (
                    <div className={`
                        flex-shrink-0 p-3 rounded-xl
                        ${iconVariants[variant]}
                    `.replace(/\s+/g, ' ').trim()}>
                        {icon}
                    </div>
                )}
                <div className="flex-1 min-w-0 pr-8">
                    {children}
                </div>
            </div>
        );
    }
);

DialogHeader.displayName = 'DialogHeader';

// Dialog Footer with action buttons
export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    divided?: boolean;
}>(
    ({ className = '', divided = true, children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex flex-col-reverse sm:flex-row sm:justify-end
                gap-3
                px-6 py-4
                ${divided ? 'border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30' : ''}
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
        </div>
    )
);

DialogFooter.displayName = 'DialogFooter';

// Dialog Title
export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
    ({ className = '', ...props }, ref) => (
        <h2
            ref={ref}
            className={`
                text-xl font-semibold
                text-slate-900 dark:text-slate-100
                leading-tight tracking-tight
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

DialogTitle.displayName = 'DialogTitle';

// Dialog Description
export const DialogDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
    ({ className = '', ...props }, ref) => (
        <p
            ref={ref}
            className={`
                mt-1.5 text-sm
                text-slate-500 dark:text-slate-400
                leading-relaxed
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

DialogDescription.displayName = 'DialogDescription';

// Dialog Trigger (for compatibility)
export const DialogTrigger = ({
    children,
    asChild,
    onClick,
    ...props
}: {
    children: React.ReactNode;
    asChild?: boolean;
    onClick?: () => void;
}) => {
    if (asChild && React.isValidElement(children)) {
        return React.cloneElement(children, {
            ...props,
            onClick: (e: React.MouseEvent) => {
                onClick?.();
                children.props.onClick?.(e);
            },
        } as any);
    }

    return (
        <div onClick={onClick} {...props}>
            {children}
        </div>
    );
};

DialogTrigger.displayName = 'DialogTrigger';

// Confirmation Dialog for common use cases
export const ConfirmDialog = ({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
    variant = 'danger',
    loading = false,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel?: () => void;
    variant?: 'default' | 'danger' | 'warning';
    loading?: boolean;
}) => {
    const iconVariants = {
        default: {
            bg: 'bg-slate-100 dark:bg-slate-800',
            text: 'text-slate-600 dark:text-slate-400',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
        },
        danger: {
            bg: 'bg-red-100 dark:bg-red-900/30',
            text: 'text-red-600 dark:text-red-400',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            ),
        },
        warning: {
            bg: 'bg-yellow-100 dark:bg-yellow-900/30',
            text: 'text-yellow-600 dark:text-yellow-400',
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            ),
        },
    };

    const buttonVariants = {
        default: 'bg-slate-600 hover:bg-slate-700',
        danger: 'bg-red-500 hover:bg-red-600',
        warning: 'bg-yellow-500 hover:bg-yellow-600',
    };

    const config = iconVariants[variant];

    return (
        <Dialog open={open} onOpenChange={onOpenChange} size="sm" showCloseButton={false}>
            <div className="p-6 text-center sm:text-left">
                <div className="sm:flex sm:items-start gap-4">
                    <div className={`
                        mx-auto sm:mx-0 flex-shrink-0 flex items-center justify-center
                        h-12 w-12 rounded-full
                        ${config.bg} ${config.text}
                    `.replace(/\s+/g, ' ').trim()}>
                        {config.icon}
                    </div>
                    <div className="mt-3 sm:mt-0">
                        <DialogTitle className="text-center sm:text-left">
                            {title}
                        </DialogTitle>
                        <DialogDescription className="text-center sm:text-left">
                            {description}
                        </DialogDescription>
                    </div>
                </div>
            </div>
            <DialogFooter className="sm:flex-row-reverse gap-3">
                <button
                    onClick={onConfirm}
                    disabled={loading}
                    className={`
                        w-full sm:w-auto px-5 py-2.5
                        rounded-xl
                        text-white font-semibold text-sm
                        ${buttonVariants[variant]}
                        shadow-sm
                        transition-all duration-200
                        hover:-translate-y-0.5 hover:shadow-md
                        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500
                    `.replace(/\s+/g, ' ').trim()}
                >
                    {loading ? (
                        <svg className="animate-spin h-5 w-5 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                    ) : confirmLabel}
                </button>
                <button
                    onClick={() => {
                        onCancel?.();
                        onOpenChange(false);
                    }}
                    disabled={loading}
                    className={`
                        w-full sm:w-auto px-5 py-2.5
                        rounded-xl
                        bg-white dark:bg-slate-800
                        text-slate-700 dark:text-slate-300
                        font-semibold text-sm
                        border-2 border-slate-200 dark:border-slate-700
                        transition-all duration-200
                        hover:bg-slate-50 dark:hover:bg-slate-700
                        hover:border-slate-300 dark:hover:border-slate-600
                        disabled:opacity-50 disabled:cursor-not-allowed
                        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500
                    `.replace(/\s+/g, ' ').trim()}
                >
                    {cancelLabel}
                </button>
            </DialogFooter>
        </Dialog>
    );
};

ConfirmDialog.displayName = 'ConfirmDialog';
