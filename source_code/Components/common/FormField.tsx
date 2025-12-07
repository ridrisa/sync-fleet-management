import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormFieldProps {
    label: string;
    id: string;
    name: string;
    value: string | number;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    helperText?: string;
    className?: string;
    inputClassName?: string;
    labelClassName?: string;
    step?: string;
    min?: string;
    max?: string;
}

/**
 * FormField - A reusable form field component with label, input, and error handling
 *
 * @example
 * ```tsx
 * <FormField
 *   label="Employee ID"
 *   id="employeeId"
 *   name="employeeId"
 *   value={formData.employeeId}
 *   onChange={handleInputChange}
 *   required
 *   error={errors.employeeId}
 * />
 * ```
 */
const FormField: React.FC<FormFieldProps> = ({
    label,
    id,
    name,
    value,
    onChange,
    type = 'text',
    placeholder,
    required = false,
    disabled = false,
    error,
    helperText,
    className,
    inputClassName,
    labelClassName,
    step,
    min,
    max,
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
            <Input
                id={id}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                step={step}
                min={min}
                max={max}
                className={cn(
                    error && 'border-red-500 focus-visible:ring-red-500',
                    inputClassName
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

export default FormField;
