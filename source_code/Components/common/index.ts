/**
 * Common Reusable Components
 *
 * This module exports all reusable UI components for the Fleet Management system.
 * Import components from this file for consistency across the application.
 *
 * @example
 * ```tsx
 * import { FormField, DialogWrapper, StatusBadge } from '@/components/common';
 * ```
 */

// Form Components
export { default as FormField } from './FormField';
export type { FormFieldProps } from './FormField';

export { default as FormSelect } from './FormSelect';
export type { FormSelectProps, SelectOption } from './FormSelect';

export { default as FormTextarea } from './FormTextarea';
export type { FormTextareaProps } from './FormTextarea';

// Dialog Components
export { default as DialogWrapper } from './DialogWrapper';
export type { DialogWrapperProps } from './DialogWrapper';

export { default as ActionButtonGroup } from './ActionButtonGroup';
export type { ActionButtonGroupProps } from './ActionButtonGroup';

// Status Components
export { default as StatusBadge } from './StatusBadge';
export type { StatusBadgeProps, StatusVariant } from './StatusBadge';

// State Components
export { default as LoadingState } from './LoadingState';
export type { LoadingStateProps } from './LoadingState';

export { default as EmptyState } from './EmptyState';
export type { EmptyStateProps } from './EmptyState';

// Data Components
export { default as DataTable } from './DataTable';
export type { DataTableProps, Column } from './DataTable';
