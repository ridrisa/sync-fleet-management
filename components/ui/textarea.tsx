import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    variant?: 'default' | 'filled';
    error?: boolean;
    success?: boolean;
    resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({
        className = '',
        variant = 'default',
        error = false,
        success = false,
        resize = 'vertical',
        disabled,
        ...props
    }, ref) => {
        const baseStyles = `
            w-full min-h-[100px]
            px-4 py-3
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
        };

        const stateStyles = error
            ? 'border-red-500 dark:border-red-500 focus:border-red-500 focus:ring-red-500/10'
            : success
                ? 'border-emerald-500 dark:border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10'
                : '';

        const resizeStyles = {
            none: 'resize-none',
            vertical: 'resize-y',
            horizontal: 'resize-x',
            both: 'resize',
        };

        return (
            <textarea
                ref={ref}
                disabled={disabled}
                className={`
                    ${baseStyles}
                    ${variants[variant].replace(/\s+/g, ' ').trim()}
                    ${stateStyles}
                    ${resizeStyles[resize]}
                    ${className}
                `.replace(/\s+/g, ' ').trim()}
                {...props}
            />
        );
    }
);

Textarea.displayName = 'Textarea';

// Auto-growing textarea
export const AutoGrowTextarea = React.forwardRef<HTMLTextAreaElement, TextareaProps & {
    maxRows?: number;
}>(({ maxRows = 10, onChange, ...props }, ref) => {
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            const lineHeight = parseInt(getComputedStyle(textarea).lineHeight);
            const maxHeight = lineHeight * maxRows;
            textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
        }
        onChange?.(e);
    };

    return (
        <Textarea
            ref={(node) => {
                textareaRef.current = node;
                if (typeof ref === 'function') {
                    ref(node);
                } else if (ref) {
                    ref.current = node;
                }
            }}
            onChange={handleChange}
            resize="none"
            {...props}
        />
    );
});

AutoGrowTextarea.displayName = 'AutoGrowTextarea';

// Textarea with character count
export const TextareaWithCount = React.forwardRef<HTMLTextAreaElement, TextareaProps & {
    maxLength?: number;
    showCount?: boolean;
}>(({ maxLength, showCount = true, value, defaultValue, onChange, className = '', ...props }, ref) => {
    const [charCount, setCharCount] = React.useState(
        (value || defaultValue || '').toString().length
    );

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setCharCount(e.target.value.length);
        onChange?.(e);
    };

    React.useEffect(() => {
        if (value !== undefined) {
            setCharCount(value.toString().length);
        }
    }, [value]);

    return (
        <div className={`relative ${className}`}>
            <Textarea
                ref={ref}
                value={value}
                defaultValue={defaultValue}
                maxLength={maxLength}
                onChange={handleChange}
                className="pb-8"
                {...props}
            />
            {showCount && (
                <div className={`
                    absolute bottom-3 right-4
                    text-xs font-medium
                    ${maxLength && charCount >= maxLength
                        ? 'text-red-500'
                        : maxLength && charCount >= maxLength * 0.9
                            ? 'text-yellow-500'
                            : 'text-slate-400 dark:text-slate-500'
                    }
                `.replace(/\s+/g, ' ').trim()}>
                    {charCount}{maxLength ? `/${maxLength}` : ''}
                </div>
            )}
        </div>
    );
});

TextareaWithCount.displayName = 'TextareaWithCount';
