import React from 'react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface SelectOption {
    value: string;
    label: string;
}

export interface FormSelectProps {
    label: string;
    id?: string;
    name: string;
    value: string;
    onValueChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    error?: string;
    helperText?: string;
    className?: string;
    labelClassName?: string;
}

/**
 * FormSelect - A reusable select field component with label and error handling
 *
 * @example
 * ```tsx
 * <FormSelect
 *   label="Nationality"
 *   name="nationality"
 *   value={formData.nationality}
 *   onValueChange={(value) => handleSelectChange('nationality', value)}
 *   options={[
 *     { value: 'Saudi', label: 'Saudi' },
 *     { value: 'Pakistani', label: 'Pakistani' }
 *   ]}
 * />
 * ```
 */
const FormSelect: React.FC<FormSelectProps> = ({
    label,
    id,
    name,
    value,
    onValueChange,
    options,
    placeholder,
    required = false,
    disabled = false,
    error,
    helperText,
    className,
    labelClassName,
}) => {
    return (
        <div className={cn('space-y-2', className)}>
            <Label
                htmlFor={id || name}
                className={cn(
                    'text-sm font-medium',
                    required && 'after:content-["*"] after:ml-0.5 after:text-red-500',
                    labelClassName
                )}
            >
                {label}
            </Label>
            <Select
                name={name}
                value={value}
                onValueChange={onValueChange}
                disabled={disabled}
            >
                <SelectTrigger className={cn(error && 'border-red-500')}>
                    <SelectValue placeholder={placeholder || `Select ${label.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && (
                <p className="text-sm text-red-500 mt-1">{error}</p>
            )}
            {helperText && !error && (
                <p className="text-sm text-gray-500 mt-1">{helperText}</p>
            )}
        </div>
    );
};

export default FormSelect;
