import React from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export interface FormTextareaProps {
    label: string;
    id: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    helperText?: string;
    className?: string;
    textareaClassName?: string;
    labelClassName?: string;
    rows?: number;
}

/**
 * FormTextarea - A reusable textarea field component with label and error handling
 *
 * @example
 * ```tsx
 * <FormTextarea
 *   label="Description"
 *   id="description"
 *   name="description"
 *   value={formData.description}
 *   onChange={handleInputChange}
 *   rows={4}
 * />
 * ```
 */
const FormTextarea: React.FC<FormTextareaProps> = ({
    label,
    id,
    name,
    value,
    onChange,
    placeholder,
    required = false,
    disabled = false,
    error,
    helperText,
    className,
    textareaClassName,
    labelClassName,
    rows = 3,
}) => {
    return (
        <div className={cn('space-y-2', className)}>
            <Label
                htmlFor={id}
                className={cn(
                    'text-sm font-medium',
                    required && 'after:content-["*"] after:ml-0.5 after:text-red-500',
                    labelClassName
                )}
            >
                {label}
            </Label>
            <Textarea
                id={id}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                rows={rows}
                className={cn(
                    error && 'border-red-500 focus-visible:ring-red-500',
                    textareaClassName
                )}
            />
            {error && (
                <p className="text-sm text-red-500 mt-1">{error}</p>
            )}
            {helperText && !error && (
                <p className="text-sm text-gray-500 mt-1">{helperText}</p>
            )}
        </div>
    );
};

export default FormTextarea;
