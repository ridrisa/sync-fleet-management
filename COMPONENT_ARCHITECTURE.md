# Component Architecture Guide

## Visual Component Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│                      BARQ Fleet Management                  │
│                     Component Architecture                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      Layout (Enhanced)                      │
│  ┌────────────┬──────────────────────────────────────────┐ │
│  │  Sidebar   │           Main Content Area              │ │
│  │ (Collap-   │  ┌────────────────────────────────────┐ │ │
│  │  sible)    │  │         Page Header                │ │ │
│  │            │  │  Title + Description + Actions     │ │ │
│  │  Core      │  └────────────────────────────────────┘ │ │
│  │  Ops       │  ┌────────────────────────────────────┐ │ │
│  │  HR/Fin    │  │      Statistics Cards              │ │ │
│  │  Fac       │  │  Total | Active | Leave | Pending  │ │ │
│  │  System    │  └────────────────────────────────────┘ │ │
│  │            │  ┌────────────────────────────────────┐ │ │
│  │  Theme     │  │        DataTable                   │ │ │
│  │  Profile   │  │  ┌──────────────────────────────┐ │ │ │
│  │  Logout    │  │  │  Search Bar                  │ │ │ │
│  └────────────┘  │  └──────────────────────────────┘ │ │ │
│                  │  ┌──────────────────────────────┐ │ │ │
│                  │  │  Sortable Table              │ │ │ │
│                  │  │  Column Headers with Sort    │ │ │ │
│                  │  │  ├─ Name      (sortable)     │ │ │ │
│                  │  │  ├─ ID        (sortable)     │ │ │ │
│                  │  │  ├─ Status    (with badge)   │ │ │ │
│                  │  │  └─ Actions   (buttons)      │ │ │ │
│                  │  └──────────────────────────────┘ │ │ │
│                  └────────────────────────────────────┘ │ │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Composition Patterns

### Pattern 1: Dialog with Form

```
DialogWrapper
├── Header (title + description)
├── Body
│   ├── FormField (name)
│   ├── FormField (email)
│   ├── FormSelect (nationality)
│   └── FormTextarea (notes)
└── Footer
    └── ActionButtonGroup
        ├── Cancel Button
        └── Submit Button (with loading)
```

**Code Example:**
```tsx
<DialogWrapper title="Add Driver" size="lg" footer={<ActionButtonGroup />}>
    <FormField label="Name" {...props} />
    <FormSelect label="Nationality" options={[...]} />
</DialogWrapper>
```

---

### Pattern 2: Data Table Page

```
Page Layout
├── Header Section
│   ├── Title + Description
│   └── Action Buttons (Add New)
├── Statistics Section
│   ├── Stat Card (Total)
│   ├── Stat Card (Active)
│   ├── Stat Card (Pending)
│   └── Stat Card (Inactive)
└── Data Section
    └── DataTable
        ├── Search Bar
        ├── Table
        │   ├── Headers (sortable)
        │   └── Rows
        │       ├── Column 1 (text)
        │       ├── Column 2 (StatusBadge)
        │       └── Column 3 (Actions)
        └── Results Count
```

**Code Example:**
```tsx
<DataTable
    data={items}
    columns={[
        { key: 'name', header: 'Name', sortable: true },
        { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
    ]}
/>
```

---

### Pattern 3: Form Field Composition

```
FormField
├── Label (with required indicator *)
├── Input Field
│   ├── Value
│   ├── onChange Handler
│   └── Validation (optional)
└── Footer
    ├── Error Message (if error)
    └── Helper Text (if no error)
```

**Visual States:**

**Normal:**
```
┌─────────────────────────────────┐
│ Full Name *                     │
│ ┌───────────────────────────┐   │
│ │ [input value]            │   │
│ └───────────────────────────┘   │
│ Helper: Enter your full name    │
└─────────────────────────────────┘
```

**Error:**
```
┌─────────────────────────────────┐
│ Full Name *                     │
│ ┌───────────────────────────┐   │
│ │ [input value]  🔴        │   │ ← Red border
│ └───────────────────────────┘   │
│ ❌ This field is required        │ ← Red error text
└─────────────────────────────────┘
```

---

## Component Dependency Graph

```
┌──────────────────────────────────────────────────────────┐
│                    Base UI Components                    │
│  (button, input, label, select, dialog, table, etc.)    │
└──────────────────────────────────────────────────────────┘
                           ↑
                           │
┌──────────────────────────────────────────────────────────┐
│               Common Reusable Components                 │
│                                                          │
│  FormField      FormSelect      FormTextarea            │
│       ↓              ↓                ↓                  │
│  DialogWrapper   StatusBadge   DataTable                │
│       ↓                              ↓                  │
│  ActionButtonGroup    LoadingState   EmptyState         │
└──────────────────────────────────────────────────────────┘
                           ↑
                           │
┌──────────────────────────────────────────────────────────┐
│                  Feature Components                      │
│                                                          │
│  AddDriverDialog    AddVehicleDialog    EditDialogs     │
│  DriversPage        VehiclesPage        OrdersPage      │
└──────────────────────────────────────────────────────────┘
```

**Key Principles:**
- Components depend on simpler components below them
- No circular dependencies
- Each layer adds specific functionality
- Easy to test in isolation

---

## State Management Flow

### Dialog State Flow

```
User Action → State Change → UI Update
     ↓              ↓            ↓
  "Click       [isOpen]      Dialog
   Add"        = true        Appears
     ↓              ↓            ↓
  "Fill       [formData]    Form Fields
   Form"       Updated       Reflect
     ↓              ↓            ↓
  "Submit"    [isSaving]    Loading
              = true         State
     ↓              ↓            ↓
  API Call    Success/      Toast +
              Error          Close
```

**Code Example:**
```tsx
const [isOpen, setIsOpen] = useState(false);          // Dialog visibility
const [formData, setFormData] = useState({...});      // Form data
const [isSaving, setIsSaving] = useState(false);      // Loading state
const [errors, setErrors] = useState({});             // Validation errors

const handleSubmit = async () => {
    setIsSaving(true);
    try {
        await api.save(formData);
        toast.success();
        setIsOpen(false);
    } catch (error) {
        setErrors(error.validationErrors);
    } finally {
        setIsSaving(false);
    }
};
```

---

## Component Props Patterns

### Standard Dialog Props

```typescript
interface StandardDialogProps {
    // Visibility
    open: boolean;                    // ✅ Always "open" (not "isOpen")
    onOpenChange: (open: boolean) => void;  // ✅ Always "onOpenChange" (not "onClose")

    // Callbacks
    onSuccess: () => void;            // Called after successful submission
    onError?: (error: Error) => void; // Called on error

    // Data (for edit dialogs)
    data?: T;                         // Initial data for editing

    // Children
    children?: React.ReactNode;       // Optional content
}
```

### Standard Table Column Props

```typescript
interface TableColumn<T> {
    key: string;                      // Data key to display
    header: string;                   // Column header text
    sortable?: boolean;               // Enable sorting (default: true)
    searchable?: boolean;             // Include in search (default: true)
    render?: (row: T) => ReactNode;   // Custom cell renderer
    className?: string;               // Cell CSS classes
    headerClassName?: string;         // Header CSS classes
}
```

---

## Styling Patterns

### Color Schemes

**Status Colors:**
```css
.status-success   { bg: green-100,  text: green-800  } /* Active, Approved */
.status-warning   { bg: yellow-100, text: yellow-800 } /* On Leave, Warning */
.status-error     { bg: red-100,    text: red-800    } /* Rejected, Error */
.status-info      { bg: blue-100,   text: blue-800   } /* In Progress */
.status-pending   { bg: orange-100, text: orange-800 } /* Pending */
.status-inactive  { bg: gray-100,   text: gray-800   } /* Inactive */
```

**Primary Actions:**
```css
.btn-primary      { bg: amber-600,  hover: amber-700 } /* Main actions */
.btn-secondary    { bg: gray-100,   hover: gray-200  } /* Secondary */
.btn-destructive  { bg: red-600,    hover: red-700   } /* Delete */
```

---

## Responsive Breakpoints

```
Mobile:    < 640px   (sm)  - Single column, collapsed sidebar
Tablet:    640-768px (md)  - Two columns, sidebar optional
Desktop:   768-1024px (lg) - Full layout, expanded sidebar
Large:     > 1024px  (xl)  - Wide layout, all features
```

**Layout Behavior:**
```
Mobile:                    Desktop:
┌──────────────┐          ┌────────┬────────────────┐
│   Header     │          │ Side   │    Header      │
│   + Menu     │          │ bar    ├────────────────┤
├──────────────┤          │        │                │
│              │          │ Nav    │    Content     │
│   Content    │          │        │                │
│   (Scroll)   │          │        │    (Scroll)    │
│              │          │        │                │
└──────────────┘          └────────┴────────────────┘
```

---

## Performance Optimization

### Component Memoization

```tsx
// ✅ Memoize expensive components
const MemoizedTable = React.memo(DataTable);

// ✅ Memoize callbacks
const handleSubmit = useCallback(async () => {
    await api.save(formData);
}, [formData]);

// ✅ Memoize computed values
const filteredData = useMemo(() => {
    return data.filter(item => item.status === 'Active');
}, [data]);
```

### Code Splitting

```tsx
// ✅ Lazy load dialogs
const AddDriverDialog = lazy(() => import('./AddDriverDialog'));

// ✅ Lazy load pages
const DriversPage = lazy(() => import('./pages/Drivers'));

// Usage with Suspense
<Suspense fallback={<LoadingState />}>
    <AddDriverDialog />
</Suspense>
```

---

## Testing Strategy

### Component Testing Levels

```
1. Unit Tests (Components in isolation)
   ├─ FormField renders correctly
   ├─ StatusBadge shows right colors
   └─ DataTable sorts properly

2. Integration Tests (Components together)
   ├─ Dialog with form fields
   ├─ Page with data table
   └─ Layout with navigation

3. E2E Tests (Full user flows)
   ├─ Add driver flow
   ├─ Edit vehicle flow
   └─ Search and filter flow
```

**Example Test:**
```tsx
describe('FormField', () => {
    it('displays error message', () => {
        render(<FormField error="Required field" {...props} />);
        expect(screen.getByText('Required field')).toBeInTheDocument();
    });

    it('shows required indicator', () => {
        render(<FormField required {...props} />);
        expect(screen.getByText('*')).toBeInTheDocument();
    });
});
```

---

## Best Practices Checklist

When creating a new component:

- [ ] Use TypeScript with strict types
- [ ] Add JSDoc comments
- [ ] Include usage examples
- [ ] Follow naming conventions
- [ ] Use consistent prop patterns
- [ ] Add error handling
- [ ] Include loading states
- [ ] Make it responsive
- [ ] Add dark mode support
- [ ] Write tests
- [ ] Document in README
- [ ] Export from index.ts

---

## Migration Checklist

When refactoring an existing component:

- [ ] Read existing component code
- [ ] Identify reusable patterns
- [ ] Create `.refactored.tsx` version
- [ ] Test side-by-side
- [ ] Update imports
- [ ] Test in production build
- [ ] Replace original
- [ ] Remove old code
- [ ] Update documentation

---

## Common Patterns Reference

### Pattern: Loading State
```tsx
{isLoading ? (
    <LoadingState message="Loading..." />
) : (
    <DataTable data={data} columns={columns} />
)}
```

### Pattern: Empty State
```tsx
{data.length === 0 ? (
    <EmptyState
        title="No data"
        action={{ label: "Add", onClick: () => setDialogOpen(true) }}
    />
) : (
    <DataTable data={data} columns={columns} />
)}
```

### Pattern: Error Handling
```tsx
try {
    await api.save(data);
    toast({ title: "Success" });
    onSuccess();
} catch (error) {
    toast({ title: "Error", variant: "destructive" });
    console.error(error);
}
```

### Pattern: Form Validation
```tsx
const validate = () => {
    const errors: Record<string, string> = {};
    if (!formData.name) errors.name = "Name is required";
    if (!formData.email) errors.email = "Email is required";
    return errors;
};
```

---

## Resources

- Component Source: `/source_code/Components/common/`
- Examples: `/source_code/Components/*.refactored.tsx`
- Documentation: `/source_code/Components/common/README.md`
- Summary: `/REFACTORING_SUMMARY.md`

---

**Last Updated**: December 2025
**Architecture Version**: 2.0
**Status**: ✅ Production Ready
