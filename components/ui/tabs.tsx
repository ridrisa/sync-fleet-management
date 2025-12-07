import React, { createContext, useContext, useState } from 'react';

// Tabs context
interface TabsContextValue {
    value: string;
    onValueChange: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

const useTabsContext = () => {
    const context = useContext(TabsContext);
    if (!context) {
        throw new Error('Tabs components must be used within a Tabs component');
    }
    return context;
};

// Tabs variants
type TabsVariant = 'default' | 'pills' | 'underline' | 'bordered';

interface TabsProps {
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
    children: React.ReactNode;
    className?: string;
}

export const Tabs = ({
    defaultValue,
    value,
    onValueChange,
    children,
    className = '',
}: TabsProps) => {
    const [internalValue, setInternalValue] = useState(defaultValue || '');

    const currentValue = value !== undefined ? value : internalValue;
    const handleValueChange = (newValue: string) => {
        if (value === undefined) {
            setInternalValue(newValue);
        }
        onValueChange?.(newValue);
    };

    return (
        <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>
            <div className={className}>
                {children}
            </div>
        </TabsContext.Provider>
    );
};

Tabs.displayName = 'Tabs';

// Tabs List
interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: TabsVariant;
    fullWidth?: boolean;
}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
    ({ className = '', variant = 'default', fullWidth = false, children, ...props }, ref) => {
        const variantStyles = {
            default: `
                bg-slate-100 dark:bg-slate-800
                p-1 rounded-xl
            `,
            pills: `
                gap-2
            `,
            underline: `
                border-b border-slate-200 dark:border-slate-700
                gap-1
            `,
            bordered: `
                border border-slate-200 dark:border-slate-700
                p-1 rounded-xl
                bg-white dark:bg-slate-900
            `,
        };

        return (
            <div
                ref={ref}
                role="tablist"
                className={`
                    inline-flex items-center
                    ${fullWidth ? 'w-full' : ''}
                    ${variantStyles[variant].replace(/\s+/g, ' ').trim()}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                data-variant={variant}
                {...props}
            >
                {children}
            </div>
        );
    }
);

TabsList.displayName = 'TabsList';

// Tabs Trigger
interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    value: string;
    icon?: React.ReactNode;
    badge?: React.ReactNode;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
    ({ className = '', value, icon, badge, children, ...props }, ref) => {
        const { value: selectedValue, onValueChange } = useTabsContext();
        const isSelected = selectedValue === value;

        return (
            <button
                ref={ref}
                role="tab"
                type="button"
                aria-selected={isSelected}
                data-state={isSelected ? 'active' : 'inactive'}
                onClick={() => onValueChange(value)}
                className={`
                    group
                    inline-flex items-center justify-center gap-2
                    px-4 py-2.5
                    text-sm font-semibold
                    whitespace-nowrap
                    transition-all duration-200 ease-out
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2
                    disabled:pointer-events-none disabled:opacity-50

                    /* Default variant styles */
                    [div[data-variant="default"]_&]:rounded-lg
                    [div[data-variant="default"]_&]:data-[state=active]:bg-white
                    [div[data-variant="default"]_&]:data-[state=active]:dark:bg-slate-700
                    [div[data-variant="default"]_&]:data-[state=active]:text-slate-900
                    [div[data-variant="default"]_&]:data-[state=active]:dark:text-slate-100
                    [div[data-variant="default"]_&]:data-[state=active]:shadow-sm
                    [div[data-variant="default"]_&]:data-[state=inactive]:text-slate-600
                    [div[data-variant="default"]_&]:data-[state=inactive]:dark:text-slate-400
                    [div[data-variant="default"]_&]:data-[state=inactive]:hover:text-slate-900
                    [div[data-variant="default"]_&]:data-[state=inactive]:dark:hover:text-slate-200

                    /* Pills variant styles */
                    [div[data-variant="pills"]_&]:rounded-xl
                    [div[data-variant="pills"]_&]:data-[state=active]:bg-amber-500
                    [div[data-variant="pills"]_&]:data-[state=active]:text-white
                    [div[data-variant="pills"]_&]:data-[state=active]:shadow-md
                    [div[data-variant="pills"]_&]:data-[state=active]:shadow-amber-500/25
                    [div[data-variant="pills"]_&]:data-[state=inactive]:text-slate-600
                    [div[data-variant="pills"]_&]:data-[state=inactive]:dark:text-slate-400
                    [div[data-variant="pills"]_&]:data-[state=inactive]:hover:bg-slate-100
                    [div[data-variant="pills"]_&]:data-[state=inactive]:dark:hover:bg-slate-800

                    /* Underline variant styles */
                    [div[data-variant="underline"]_&]:rounded-none
                    [div[data-variant="underline"]_&]:border-b-2
                    [div[data-variant="underline"]_&]:border-transparent
                    [div[data-variant="underline"]_&]:-mb-px
                    [div[data-variant="underline"]_&]:data-[state=active]:border-amber-500
                    [div[data-variant="underline"]_&]:data-[state=active]:text-amber-600
                    [div[data-variant="underline"]_&]:data-[state=active]:dark:text-amber-500
                    [div[data-variant="underline"]_&]:data-[state=inactive]:text-slate-600
                    [div[data-variant="underline"]_&]:data-[state=inactive]:dark:text-slate-400
                    [div[data-variant="underline"]_&]:data-[state=inactive]:hover:text-slate-900
                    [div[data-variant="underline"]_&]:data-[state=inactive]:dark:hover:text-slate-200
                    [div[data-variant="underline"]_&]:data-[state=inactive]:hover:border-slate-300

                    /* Bordered variant styles */
                    [div[data-variant="bordered"]_&]:rounded-lg
                    [div[data-variant="bordered"]_&]:data-[state=active]:bg-amber-50
                    [div[data-variant="bordered"]_&]:data-[state=active]:dark:bg-amber-900/20
                    [div[data-variant="bordered"]_&]:data-[state=active]:text-amber-700
                    [div[data-variant="bordered"]_&]:data-[state=active]:dark:text-amber-400
                    [div[data-variant="bordered"]_&]:data-[state=active]:ring-1
                    [div[data-variant="bordered"]_&]:data-[state=active]:ring-amber-200
                    [div[data-variant="bordered"]_&]:data-[state=active]:dark:ring-amber-800
                    [div[data-variant="bordered"]_&]:data-[state=inactive]:text-slate-600
                    [div[data-variant="bordered"]_&]:data-[state=inactive]:dark:text-slate-400
                    [div[data-variant="bordered"]_&]:data-[state=inactive]:hover:bg-slate-50
                    [div[data-variant="bordered"]_&]:data-[state=inactive]:dark:hover:bg-slate-800

                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {icon && <span className="flex-shrink-0">{icon}</span>}
                {children}
                {badge && <span className="ml-1">{badge}</span>}
            </button>
        );
    }
);

TabsTrigger.displayName = 'TabsTrigger';

// Tabs Content
interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
    value: string;
    forceMount?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
    ({ className = '', value, forceMount = false, children, ...props }, ref) => {
        const { value: selectedValue } = useTabsContext();
        const isSelected = selectedValue === value;

        if (!isSelected && !forceMount) return null;

        return (
            <div
                ref={ref}
                role="tabpanel"
                data-state={isSelected ? 'active' : 'inactive'}
                hidden={!isSelected}
                tabIndex={0}
                className={`
                    mt-4
                    focus-visible:outline-none
                    focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2
                    data-[state=active]:animate-fade-up
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            >
                {children}
            </div>
        );
    }
);

TabsContent.displayName = 'TabsContent';
