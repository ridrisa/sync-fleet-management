import React, { useState, useRef, useEffect } from 'react';

export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
    icon?: React.ReactNode;
    description?: string;
}

export interface SelectProps {
    options: SelectOption[];
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    error?: boolean;
    success?: boolean;
    variant?: 'default' | 'filled';
    size?: 'sm' | 'md' | 'lg';
    className?: string;
    searchable?: boolean;
    clearable?: boolean;
}

export const Select = ({
    options = [],
    value,
    defaultValue,
    onChange,
    placeholder = 'Select an option',
    disabled = false,
    error = false,
    success = false,
    variant = 'default',
    size = 'md',
    className = '',
    searchable = false,
    clearable = false,
}: SelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(value || defaultValue || '');
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Ensure options is always an array
    const safeOptions = Array.isArray(options) ? options : [];
    const selectedOption = safeOptions.find(opt => opt.value === selectedValue);

    const filteredOptions = searchable && searchQuery
        ? safeOptions.filter(opt =>
            opt.label.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : safeOptions;

    useEffect(() => {
        if (value !== undefined) {
            setSelectedValue(value);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchQuery('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && searchable && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isOpen, searchable]);

    const handleSelect = (optionValue: string) => {
        setSelectedValue(optionValue);
        onChange?.(optionValue);
        setIsOpen(false);
        setSearchQuery('');
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedValue('');
        onChange?.('');
    };

    const variants = {
        default: `
            bg-white dark:bg-slate-900
            border-2 border-slate-200 dark:border-slate-700
            hover:border-slate-300 dark:hover:border-slate-600
        `,
        filled: `
            bg-slate-100 dark:bg-slate-800
            border-2 border-transparent
            hover:bg-slate-200 dark:hover:bg-slate-700
        `,
    };

    const sizes = {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4 text-sm',
        lg: 'h-13 px-5 text-base',
    };

    const stateStyles = error
        ? 'border-red-500 dark:border-red-500'
        : success
            ? 'border-emerald-500 dark:border-emerald-500'
            : '';

    const openStyles = isOpen
        ? 'border-amber-500 dark:border-amber-500 ring-4 ring-amber-500/10'
        : '';

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`
                    w-full flex items-center justify-between gap-2
                    rounded-xl
                    font-medium
                    text-left
                    transition-all duration-200 ease-out
                    disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-800/50
                    ${variants[variant].replace(/\s+/g, ' ').trim()}
                    ${sizes[size]}
                    ${stateStyles}
                    ${openStyles}
                `.replace(/\s+/g, ' ').trim()}
            >
                <span className={`
                    flex-1 truncate
                    ${selectedOption ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-500'}
                `}>
                    {selectedOption ? (
                        <span className="flex items-center gap-2">
                            {selectedOption.icon}
                            {selectedOption.label}
                        </span>
                    ) : placeholder}
                </span>

                <div className="flex items-center gap-1">
                    {clearable && selectedValue && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                            <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                    <svg
                        className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </button>

            {isOpen && (
                <div className={`
                    absolute z-50 w-full mt-2
                    bg-white dark:bg-slate-900
                    border border-slate-200 dark:border-slate-700
                    rounded-xl
                    shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50
                    overflow-hidden
                    animate-fade-up
                `.replace(/\s+/g, ' ').trim()}>
                    {searchable && (
                        <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search..."
                                className={`
                                    w-full h-9 px-3
                                    bg-slate-100 dark:bg-slate-800
                                    border-0 rounded-lg
                                    text-sm text-slate-900 dark:text-slate-100
                                    placeholder:text-slate-400
                                    focus:outline-none focus:ring-2 focus:ring-amber-500/20
                                `.replace(/\s+/g, ' ').trim()}
                            />
                        </div>
                    )}

                    <div className="max-h-60 overflow-y-auto scrollbar-thin py-1">
                        {filteredOptions.length === 0 ? (
                            <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">
                                No options found
                            </div>
                        ) : (
                            filteredOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    disabled={option.disabled}
                                    onClick={() => !option.disabled && handleSelect(option.value)}
                                    className={`
                                        w-full flex items-center gap-3 px-4 py-2.5
                                        text-left text-sm
                                        transition-colors duration-150
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                        ${option.value === selectedValue
                                            ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }
                                    `.replace(/\s+/g, ' ').trim()}
                                >
                                    {option.icon && (
                                        <span className="flex-shrink-0">{option.icon}</span>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium truncate">{option.label}</div>
                                        {option.description && (
                                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                                {option.description}
                                            </div>
                                        )}
                                    </div>
                                    {option.value === selectedValue && (
                                        <svg className="h-5 w-5 text-amber-600 dark:text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

Select.displayName = 'Select';

// Legacy components for backwards compatibility
export const SelectTrigger = ({ className = '', children, ...props }: any) => (
    <button
        className={`
            flex h-11 w-full items-center justify-between gap-2
            rounded-xl px-4
            bg-white dark:bg-slate-900
            border-2 border-slate-200 dark:border-slate-700
            text-sm font-medium
            transition-all duration-200 ease-out
            hover:border-slate-300 dark:hover:border-slate-600
            focus:border-amber-500 dark:focus:border-amber-500
            focus:ring-4 focus:ring-amber-500/10
            disabled:cursor-not-allowed disabled:opacity-50
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    >
        {children}
        <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
    </button>
);

export const SelectValue = ({ placeholder, ...props }: any) => (
    <span className="block truncate text-slate-400 dark:text-slate-500" {...props}>
        {placeholder}
    </span>
);

export const SelectContent = ({ className = '', children, ...props }: any) => (
    <div
        className={`
            absolute z-50 w-full mt-2
            min-w-[8rem] max-h-60 overflow-y-auto
            bg-white dark:bg-slate-900
            border border-slate-200 dark:border-slate-700
            rounded-xl
            shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50
            py-1
            animate-fade-up
            scrollbar-thin
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    >
        {children}
    </div>
);

export const SelectItem = ({ className = '', children, value, ...props }: any) => (
    <div
        className={`
            relative flex cursor-pointer select-none items-center gap-3
            rounded-lg mx-1 px-3 py-2.5
            text-sm font-medium
            text-slate-700 dark:text-slate-300
            transition-colors duration-150
            hover:bg-slate-100 dark:hover:bg-slate-800
            focus:bg-slate-100 dark:focus:bg-slate-800
            data-[disabled]:pointer-events-none data-[disabled]:opacity-50
            ${className}
        `.replace(/\s+/g, ' ').trim()}
        {...props}
    >
        <span className="flex-1 truncate">{children}</span>
    </div>
);

// Native Select for simpler use cases
export const NativeSelect = React.forwardRef<
    HTMLSelectElement,
    React.SelectHTMLAttributes<HTMLSelectElement> & {
        error?: boolean;
        success?: boolean;
    }
>(({ className = '', error, success, children, ...props }, ref) => (
    <div className="relative">
        <select
            ref={ref}
            className={`
                w-full h-11 px-4 pr-10
                appearance-none
                bg-white dark:bg-slate-900
                border-2 rounded-xl
                text-sm font-medium text-slate-900 dark:text-slate-100
                transition-all duration-200 ease-out
                focus:ring-4 focus:ring-amber-500/10
                disabled:cursor-not-allowed disabled:opacity-50
                ${error
                    ? 'border-red-500 focus:border-red-500'
                    : success
                        ? 'border-emerald-500 focus:border-emerald-500'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 focus:border-amber-500'
                }
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
        </div>
    </div>
));

NativeSelect.displayName = 'NativeSelect';
