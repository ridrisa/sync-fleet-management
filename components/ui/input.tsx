import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    variant?: 'default' | 'filled' | 'underlined';
    inputSize?: 'sm' | 'md' | 'lg';
    error?: boolean;
    success?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    leftAddon?: React.ReactNode;
    rightAddon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({
        className = '',
        variant = 'default',
        inputSize = 'md',
        error = false,
        success = false,
        leftIcon,
        rightIcon,
        leftAddon,
        rightAddon,
        disabled,
        ...props
    }, ref) => {
        const baseStyles = `
            w-full
            font-medium
            text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            transition-all duration-200 ease-out
            disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-800/50
        `.replace(/\s+/g, ' ').trim();

        const variants = {
            default: `
                bg-white dark:bg-slate-900
                border-2 border-slate-200 dark:border-slate-700
                rounded-xl
                focus:border-amber-500 dark:focus:border-amber-500
                focus:ring-4 focus:ring-amber-500/10
                hover:border-slate-300 dark:hover:border-slate-600
            `,
            filled: `
                bg-slate-100 dark:bg-slate-800
                border-2 border-transparent
                rounded-xl
                focus:bg-white dark:focus:bg-slate-900
                focus:border-amber-500 dark:focus:border-amber-500
                focus:ring-4 focus:ring-amber-500/10
                hover:bg-slate-200 dark:hover:bg-slate-700
            `,
            underlined: `
                bg-transparent
                border-0 border-b-2 border-slate-200 dark:border-slate-700
                rounded-none
                focus:border-amber-500 dark:focus:border-amber-500
                hover:border-slate-300 dark:hover:border-slate-600
                px-0
            `,
        };

        const sizes = {
            sm: 'h-9 px-3 text-sm',
            md: 'h-11 px-4 text-sm',
            lg: 'h-13 px-5 text-base',
        };

        const stateStyles = error
            ? 'border-red-500 dark:border-red-500 focus:border-red-500 focus:ring-red-500/10'
            : success
                ? 'border-emerald-500 dark:border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10'
                : '';

        const iconPadding = leftIcon ? 'pl-11' : '';
        const rightIconPadding = rightIcon ? 'pr-11' : '';

        // If there are addons, wrap the input
        if (leftAddon || rightAddon) {
            return (
                <div className="flex items-stretch">
                    {leftAddon && (
                        <div className={`
                            flex items-center px-4
                            bg-slate-100 dark:bg-slate-800
                            border-2 border-r-0 border-slate-200 dark:border-slate-700
                            rounded-l-xl
                            text-sm font-medium text-slate-500 dark:text-slate-400
                        `.replace(/\s+/g, ' ').trim()}>
                            {leftAddon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        disabled={disabled}
                        className={`
                            ${baseStyles}
                            ${variants[variant].replace(/\s+/g, ' ').trim()}
                            ${sizes[inputSize]}
                            ${stateStyles}
                            ${leftAddon ? 'rounded-l-none' : ''}
                            ${rightAddon ? 'rounded-r-none' : ''}
                            ${className}
                        `.replace(/\s+/g, ' ').trim()}
                        {...props}
                    />
                    {rightAddon && (
                        <div className={`
                            flex items-center px-4
                            bg-slate-100 dark:bg-slate-800
                            border-2 border-l-0 border-slate-200 dark:border-slate-700
                            rounded-r-xl
                            text-sm font-medium text-slate-500 dark:text-slate-400
                        `.replace(/\s+/g, ' ').trim()}>
                            {rightAddon}
                        </div>
                    )}
                </div>
            );
        }

        // Input with icons
        if (leftIcon || rightIcon) {
            return (
                <div className="relative">
                    {leftIcon && (
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                            {leftIcon}
                        </div>
                    )}
                    <input
                        ref={ref}
                        disabled={disabled}
                        className={`
                            ${baseStyles}
                            ${variants[variant].replace(/\s+/g, ' ').trim()}
                            ${sizes[inputSize]}
                            ${stateStyles}
                            ${iconPadding}
                            ${rightIconPadding}
                            ${className}
                        `.replace(/\s+/g, ' ').trim()}
                        {...props}
                    />
                    {rightIcon && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none">
                            {rightIcon}
                        </div>
                    )}
                </div>
            );
        }

        return (
            <input
                ref={ref}
                disabled={disabled}
                className={`
                    ${baseStyles}
                    ${variants[variant].replace(/\s+/g, ' ').trim()}
                    ${sizes[inputSize]}
                    ${stateStyles}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            />
        );
    }
);

Input.displayName = 'Input';

// Search Input variant
export const SearchInput = React.forwardRef<HTMLInputElement, Omit<InputProps, 'leftIcon'>>(
    ({ className = '', ...props }, ref) => (
        <Input
            ref={ref}
            type="search"
            leftIcon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            }
            className={className}
            {...props}
        />
    )
);

SearchInput.displayName = 'SearchInput';

// Input with floating label
export const FloatingInput = React.forwardRef<HTMLInputElement, InputProps & { label: string }>(
    ({ className = '', label, id, ...props }, ref) => {
        const inputId = id || `floating-${Math.random().toString(36).substr(2, 9)}`;

        return (
            <div className="relative">
                <input
                    ref={ref}
                    id={inputId}
                    placeholder=" "
                    className={`
                        peer
                        w-full h-14 px-4 pt-5 pb-2
                        bg-white dark:bg-slate-900
                        border-2 border-slate-200 dark:border-slate-700
                        rounded-xl
                        text-slate-900 dark:text-slate-100
                        placeholder-transparent
                        transition-all duration-200 ease-out
                        focus:border-amber-500 dark:focus:border-amber-500
                        focus:ring-4 focus:ring-amber-500/10
                        hover:border-slate-300 dark:hover:border-slate-600
                        disabled:cursor-not-allowed disabled:opacity-50
                        ${className}
                    `.replace(/\s+/g, ' ').trim()}
                    {...props}
                />
                <label
                    htmlFor={inputId}
                    className={`
                        absolute left-4 top-4
                        text-slate-500 dark:text-slate-400
                        transition-all duration-200 ease-out
                        pointer-events-none
                        peer-placeholder-shown:text-base
                        peer-placeholder-shown:top-4
                        peer-focus:text-xs
                        peer-focus:top-2
                        peer-focus:text-amber-600 dark:peer-focus:text-amber-500
                        peer-[:not(:placeholder-shown)]:text-xs
                        peer-[:not(:placeholder-shown)]:top-2
                    `.replace(/\s+/g, ' ').trim()}
                >
                    {label}
                </label>
            </div>
        );
    }
);

FloatingInput.displayName = 'FloatingInput';

// Input group for combining label, input, helper text, and error message
export interface InputGroupProps {
    label?: string;
    helperText?: string;
    errorMessage?: string;
    required?: boolean;
    children: React.ReactNode;
    className?: string;
}

export const InputGroup = ({
    label,
    helperText,
    errorMessage,
    required,
    children,
    className = '',
}: InputGroupProps) => {
    return (
        <div className={`space-y-2 ${className}`}>
            {label && (
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </label>
            )}
            {children}
            {errorMessage ? (
                <p className="text-sm text-red-500 dark:text-red-400 flex items-center gap-1">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errorMessage}
                </p>
            ) : helperText ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">{helperText}</p>
            ) : null}
        </div>
    );
};

InputGroup.displayName = 'InputGroup';
