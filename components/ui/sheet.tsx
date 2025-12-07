import React, { useEffect, useCallback } from 'react';

type SheetSide = 'left' | 'right' | 'top' | 'bottom';
type SheetSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

const sheetSizes: Record<SheetSide, Record<SheetSize, string>> = {
    left: {
        sm: 'w-80',
        md: 'w-96',
        lg: 'w-[480px]',
        xl: 'w-[640px]',
        full: 'w-full',
    },
    right: {
        sm: 'w-80',
        md: 'w-96',
        lg: 'w-[480px]',
        xl: 'w-[640px]',
        full: 'w-full',
    },
    top: {
        sm: 'h-1/4',
        md: 'h-1/3',
        lg: 'h-1/2',
        xl: 'h-2/3',
        full: 'h-full',
    },
    bottom: {
        sm: 'h-1/4',
        md: 'h-1/3',
        lg: 'h-1/2',
        xl: 'h-2/3',
        full: 'h-full',
    },
};

const sheetPositions: Record<SheetSide, string> = {
    left: 'inset-y-0 left-0',
    right: 'inset-y-0 right-0',
    top: 'inset-x-0 top-0',
    bottom: 'inset-x-0 bottom-0',
};

const sheetAnimations: Record<SheetSide, { enter: string; exit: string }> = {
    left: {
        enter: 'animate-slide-in-left',
        exit: 'animate-slide-out-left',
    },
    right: {
        enter: 'animate-slide-in-right',
        exit: 'animate-slide-out-right',
    },
    top: {
        enter: 'animate-slide-in-top',
        exit: 'animate-slide-out-top',
    },
    bottom: {
        enter: 'animate-slide-in-bottom',
        exit: 'animate-slide-out-bottom',
    },
};

export interface SheetProps {
    children: React.ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    side?: SheetSide;
    size?: SheetSize;
    closeOnOverlayClick?: boolean;
    closeOnEscape?: boolean;
    showCloseButton?: boolean;
}

export const Sheet = ({
    children,
    open,
    onOpenChange,
    side = 'right',
    size = 'md',
    closeOnOverlayClick = true,
    closeOnEscape = true,
    showCloseButton = true,
}: SheetProps) => {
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

    const isHorizontal = side === 'left' || side === 'right';

    return (
        <div className="fixed inset-0 z-50">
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

            {/* Sheet Content */}
            <div
                className={`
                    fixed z-50
                    ${sheetPositions[side]}
                    ${isHorizontal ? sheetSizes[side][size] : 'w-full'}
                    ${!isHorizontal ? sheetSizes[side][size] : 'h-full'}
                    bg-white dark:bg-slate-900
                    shadow-2xl shadow-slate-900/20 dark:shadow-black/40
                    border-slate-200 dark:border-slate-800
                    ${side === 'left' ? 'border-r' : ''}
                    ${side === 'right' ? 'border-l' : ''}
                    ${side === 'top' ? 'border-b' : ''}
                    ${side === 'bottom' ? 'border-t' : ''}
                    flex flex-col
                    animate-slide-in-right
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
                        aria-label="Close sheet"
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

Sheet.displayName = 'Sheet';

// Sheet Content wrapper
export const SheetContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & {
    side?: SheetSide;
}>(({ className = '', children, ...props }, ref) => (
    <div
        ref={ref}
        className={`
            flex-1 overflow-y-auto
            scrollbar-thin
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    >
        {children}
    </div>
));

SheetContent.displayName = 'SheetContent';

// Sheet Header
export const SheetHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className = '', children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex flex-col space-y-2
                px-6 pt-6 pb-4
                border-b border-slate-100 dark:border-slate-800
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            <div className="pr-8">
                {children}
            </div>
        </div>
    )
);

SheetHeader.displayName = 'SheetHeader';

// Sheet Title
export const SheetTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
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

SheetTitle.displayName = 'SheetTitle';

// Sheet Description
export const SheetDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
    ({ className = '', ...props }, ref) => (
        <p
            ref={ref}
            className={`
                text-sm
                text-slate-500 dark:text-slate-400
                leading-relaxed
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        />
    )
);

SheetDescription.displayName = 'SheetDescription';

// Sheet Footer
export const SheetFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className = '', children, ...props }, ref) => (
        <div
            ref={ref}
            className={`
                flex flex-col-reverse sm:flex-row sm:justify-end
                gap-3
                px-6 py-4
                border-t border-slate-100 dark:border-slate-800
                bg-slate-50/50 dark:bg-slate-800/30
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
        </div>
    )
);

SheetFooter.displayName = 'SheetFooter';

// Sheet Trigger (for compatibility)
export const SheetTrigger = ({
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

SheetTrigger.displayName = 'SheetTrigger';
