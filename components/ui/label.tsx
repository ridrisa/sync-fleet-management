import React from 'react';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    required?: boolean;
    optional?: boolean;
    disabled?: boolean;
    error?: boolean;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
    ({ className = '', required, optional, disabled, error, children, ...props }, ref) => (
        <label
            ref={ref}
            className={`
                inline-flex items-center gap-1
                text-sm font-semibold leading-none
                text-slate-700 dark:text-slate-300
                peer-disabled:cursor-not-allowed peer-disabled:opacity-70
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                ${error ? 'text-red-600 dark:text-red-400' : ''}
                ${className}
            `.replace(/\s+/g, ' ').trim()}
            {...props}
        >
            {children}
            {required && (
                <span className="text-red-500" aria-hidden="true">*</span>
            )}
            {optional && (
                <span className="text-slate-400 dark:text-slate-500 font-normal text-xs">
                    (optional)
                </span>
            )}
        </label>
    )
);

Label.displayName = "Label";

// Label with description
export const LabelWithDescription = React.forwardRef<HTMLLabelElement, LabelProps & {
    description?: string;
}>(({ description, children, ...props }, ref) => (
    <div className="space-y-1">
        <Label ref={ref} {...props}>{children}</Label>
        {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
                {description}
            </p>
        )}
    </div>
));

LabelWithDescription.displayName = "LabelWithDescription";
