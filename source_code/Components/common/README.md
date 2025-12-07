# Reusable Components Library

This directory contains a comprehensive set of reusable UI components designed for the BARQ Fleet Management system. These components follow consistent patterns, provide type safety, and promote code reusability across the application.

## Table of Contents

1. [Form Components](#form-components)
2. [Dialog Components](#dialog-components)
3. [Status Components](#status-components)
4. [State Components](#state-components)
5. [Data Components](#data-components)
6. [Migration Guide](#migration-guide)
7. [Best Practices](#best-practices)

---

## Form Components

### FormField

A standardized input field with label, validation, and error handling.

**Features:**
- Built-in label with required indicator
- Error message display
- Helper text support
- Type-safe props
- Consistent styling

**Props:**
```typescript
interface FormFieldProps {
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
}
```

**Usage:**
```tsx
import { FormField } from '@/components/common';

<FormField
    label="Employee ID"
    id="employeeId"
    name="employeeId"
    value={formData.employeeId}
    onChange={handleInputChange}
    required
    error={errors.employeeId}
    helperText="Must be unique within your organization"
/>
```

---

### FormSelect

A standardized select dropdown with label and error handling.

**Features:**
- Consistent dropdown styling
- Option-based configuration
- Error state handling
- Auto-generated placeholder

**Props:**
```typescript
interface FormSelectProps {
    label: string;
    name: string;
    value: string;
    onValueChange: (value: string) => void;
    options: SelectOption[];
    placeholder?: string;
    required?: boolean;
    error?: string;
}

interface SelectOption {
    value: string;
    label: string;
}
```

**Usage:**
```tsx
import { FormSelect } from '@/components/common';

const NATIONALITY_OPTIONS = [
    { value: 'Saudi', label: 'Saudi' },
    { value: 'Pakistani', label: 'Pakistani' },
    { value: 'Indian', label: 'Indian' },
];

<FormSelect
    label="Nationality"
    name="nationality"
    value={formData.nationality}
    onValueChange={(value) => handleSelectChange('nationality', value)}
    options={NATIONALITY_OPTIONS}
    required
/>
```

---

### FormTextarea

A standardized textarea field with label and error handling.

**Usage:**
```tsx
import { FormTextarea } from '@/components/common';

<FormTextarea
    label="Description"
    id="description"
    name="description"
    value={formData.description}
    onChange={handleInputChange}
    rows={4}
    placeholder="Enter detailed description..."
/>
```

---

## Dialog Components

### DialogWrapper

A standardized dialog component with consistent structure and behavior.

**Features:**
- Uniform open/onOpenChange interface
- Configurable sizes (sm, md, lg, xl, 2xl)
- Built-in header and footer sections
- Scrollable content
- Responsive design

**Props:**
```typescript
interface DialogWrapperProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}
```

**Usage:**
```tsx
import { DialogWrapper, ActionButtonGroup } from '@/components/common';

<DialogWrapper
    open={isOpen}
    onOpenChange={setIsOpen}
    title="Add New Driver"
    description="Fill in the driver details below"
    size="lg"
    footer={
        <ActionButtonGroup
            onCancel={() => setIsOpen(false)}
            onSubmit={handleSubmit}
            submitLabel="Add Driver"
            isLoading={isSaving}
        />
    }
>
    <div className="grid gap-4 py-4">
        {/* Form content */}
    </div>
</DialogWrapper>
```

---

### ActionButtonGroup

A standardized button group for dialog footers.

**Features:**
- Consistent button layout
- Loading state with spinner
- Customizable variants and labels
- Support for additional buttons

**Usage:**
```tsx
import { ActionButtonGroup } from '@/components/common';

<ActionButtonGroup
    onCancel={() => setIsOpen(false)}
    onSubmit={handleSubmit}
    submitLabel="Save Changes"
    cancelLabel="Discard"
    isLoading={isSaving}
    submitDisabled={!isValid}
/>
```

---

## Status Components

### StatusBadge

A flexible badge component for displaying status information.

**Features:**
- Auto-mapping of common statuses to colors
- Predefined color schemes
- Support for custom icons
- Consistent styling

**Usage:**
```tsx
import { StatusBadge } from '@/components/common';

// Auto-mapped variants
<StatusBadge status="Active" />
<StatusBadge status="Pending Approval" />
<StatusBadge status="In Maintenance" />

// Custom variant
<StatusBadge status="Custom Status" variant="info" />

// With icon
<StatusBadge
    status="Verified"
    variant="success"
    icon={<CheckCircle className="h-3 w-3" />}
/>
```

**Auto-mapped Statuses:**
- `active` → green (success)
- `pending` → orange (pending)
- `approved` → green (success)
- `rejected` → red (error)
- `in progress` → blue (info)
- `pending onboarding` → orange (pending)
- `in maintenance` → yellow (warning)
- And many more...

---

## State Components

### LoadingState

A consistent loading indicator component.

**Features:**
- Multiple size options
- Optional loading message
- Full-screen overlay option
- Spinning animation

**Usage:**
```tsx
import { LoadingState } from '@/components/common';

// Inline loading
<LoadingState message="Loading data..." size="md" />

// Full-screen loading
<LoadingState fullScreen size="lg" message="Loading your workspace..." />

// Minimal loading
<LoadingState size="sm" />
```

---

### EmptyState

A component for displaying empty state messages.

**Features:**
- Customizable icon
- Title and description
- Optional call-to-action button
- Consistent styling

**Usage:**
```tsx
import { EmptyState } from '@/components/common';
import { Users } from 'lucide-react';

<EmptyState
    icon={<Users className="h-12 w-12 text-gray-400" />}
    title="No drivers found"
    description="Get started by adding your first driver to the system"
    action={{
        label: "Add Driver",
        onClick: () => setIsDialogOpen(true)
    }}
/>
```

---

## Data Components

### DataTable

A powerful, reusable table component with sorting and filtering.

**Features:**
- Column-based sorting (ascending/descending)
- Global search across searchable columns
- Custom cell rendering
- Loading and empty states
- Row click handlers
- Type-safe with generics

**Props:**
```typescript
interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    loading?: boolean;
    emptyMessage?: string;
    onRowClick?: (row: T) => void;
    showSearch?: boolean;
}

interface Column<T> {
    key: string;
    header: string;
    sortable?: boolean;
    searchable?: boolean;
    render?: (row: T) => React.ReactNode;
}
```

**Usage:**
```tsx
import { DataTable, StatusBadge } from '@/components/common';

const columns = [
    {
        key: 'name',
        header: 'Name',
        sortable: true,
        searchable: true,
    },
    {
        key: 'employeeId',
        header: 'Employee ID',
        sortable: true,
    },
    {
        key: 'status',
        header: 'Status',
        render: (driver) => <StatusBadge status={driver.status} />,
    },
    {
        key: 'actions',
        header: 'Actions',
        sortable: false,
        render: (driver) => (
            <Button onClick={() => handleEdit(driver)}>Edit</Button>
        ),
    },
];

<DataTable
    data={drivers}
    columns={columns}
    loading={isLoading}
    emptyMessage="No drivers found"
    onRowClick={(driver) => navigate(`/drivers/${driver.id}`)}
    emptyAction={{
        label: "Add Driver",
        onClick: () => setDialogOpen(true)
    }}
/>
```

---

## Migration Guide

### Before (Old Pattern):

```tsx
// Old AddDriverDialog.tsx
<Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
            <DialogTitle>Add New Driver</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input id="name" name="name" value={formData.name} onChange={handleInputChange} />
                </div>
            </div>
        </div>
        <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Driver
            </Button>
        </DialogFooter>
    </DialogContent>
</Dialog>
```

### After (New Pattern):

```tsx
// New AddDriverDialog.refactored.tsx
import { DialogWrapper, ActionButtonGroup, FormField } from '@/components/common';

<DialogWrapper
    open={open}
    onOpenChange={onOpenChange}
    title="Add New Driver"
    description="Fill in the driver details"
    size="lg"
    footer={
        <ActionButtonGroup
            onCancel={() => onOpenChange(false)}
            onSubmit={handleSubmit}
            submitLabel="Add Driver"
            isLoading={isSaving}
        />
    }
>
    <div className="grid gap-4 py-4">
        <div className="grid grid-cols-2 gap-4">
            <FormField
                label="Full Name"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
            />
        </div>
    </div>
</DialogWrapper>
```

---

## Best Practices

### 1. Import from Index

Always import from the common index file:
```tsx
import { FormField, DialogWrapper, StatusBadge } from '@/components/common';
```

### 2. Extract Options as Constants

Define select options outside components for reusability:
```tsx
const NATIONALITY_OPTIONS: SelectOption[] = [
    { value: 'Saudi', label: 'Saudi' },
    { value: 'Pakistani', label: 'Pakistani' },
];
```

### 3. Use Type-Safe Props

Leverage TypeScript for better developer experience:
```tsx
interface FormData {
    name: string;
    employeeId: string;
    status: 'Active' | 'Inactive';
}

const [formData, setFormData] = useState<FormData>({...});
```

### 4. Consistent Validation

Use the same validation patterns across forms:
```tsx
const validateForm = (): boolean => {
    if (!formData.name) {
        toast({ title: 'Error', description: 'Name is required', variant: 'destructive' });
        return false;
    }
    return true;
};
```

### 5. Form Reset Pattern

Always reset forms after successful submission:
```tsx
const resetForm = () => {
    setFormData(initialFormData);
};

const handleSubmit = async () => {
    try {
        await saveData(formData);
        onSuccess();
        onOpenChange(false);
        resetForm(); // Always reset
    } catch (error) {
        // Handle error
    }
};
```

### 6. Loading States

Always provide loading feedback:
```tsx
{isLoading ? (
    <LoadingState message="Loading drivers..." />
) : (
    <DataTable data={drivers} columns={columns} />
)}
```

### 7. Empty States

Provide helpful empty states with actions:
```tsx
<EmptyState
    title="No data found"
    description="Get started by adding your first item"
    action={{
        label: "Add Item",
        onClick: () => setDialogOpen(true)
    }}
/>
```

---

## Component Checklist

When creating a new dialog or form, use this checklist:

- [ ] Use `DialogWrapper` for consistent structure
- [ ] Use `FormField` / `FormSelect` / `FormTextarea` for inputs
- [ ] Use `ActionButtonGroup` for footer buttons
- [ ] Add proper validation with error messages
- [ ] Include loading state with `isLoading`
- [ ] Add form reset after submission
- [ ] Use `StatusBadge` for status displays
- [ ] Provide helpful error messages via toast
- [ ] Extract options as constants
- [ ] Add TypeScript types for form data

---

## Examples

See the refactored dialog examples:
- `/Components/AddDriverDialog.refactored.tsx`
- `/Components/AddVehicleDialog.refactored.tsx`

These demonstrate the complete pattern for creating new dialogs using the reusable components.

---

## Support

For questions or issues with these components, please refer to the component source code or reach out to the development team.
