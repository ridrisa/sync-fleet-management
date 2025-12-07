# Quick Reference Guide - Reusable Components

> **Quick access guide for BARQ Fleet Management reusable components**

---

## 🚀 Quick Import

```tsx
import {
    // Forms
    FormField,
    FormSelect,
    FormTextarea,
    // Dialogs
    DialogWrapper,
    ActionButtonGroup,
    // Status & State
    StatusBadge,
    LoadingState,
    EmptyState,
    // Data
    DataTable,
} from '@/components/common';
```

---

## 📝 Form Components

### FormField - Input with Label
```tsx
<FormField
    label="Name"
    id="name"
    name="name"
    value={formData.name}
    onChange={handleInputChange}
    required                        // Shows * indicator
    error={errors.name}             // Red border + message
    helperText="Enter full name"    // Gray helper text
    type="text"                     // text|email|number|date|password
/>
```

### FormSelect - Dropdown with Label
```tsx
<FormSelect
    label="Status"
    name="status"
    value={formData.status}
    onValueChange={(val) => setFormData({...formData, status: val})}
    options={[
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' }
    ]}
    required
    error={errors.status}
/>
```

### FormTextarea - Text Area with Label
```tsx
<FormTextarea
    label="Description"
    id="description"
    name="description"
    value={formData.description}
    onChange={handleInputChange}
    rows={4}
    placeholder="Enter details..."
/>
```

---

## 🪟 Dialog Components

### DialogWrapper - Standard Dialog
```tsx
<DialogWrapper
    open={isOpen}
    onOpenChange={setIsOpen}
    title="Dialog Title"
    description="Optional description"
    size="md"                       // sm|md|lg|xl|2xl
    footer={<ActionButtonGroup />}
>
    {/* Your content */}
</DialogWrapper>
```

### ActionButtonGroup - Dialog Buttons
```tsx
<ActionButtonGroup
    onCancel={() => setIsOpen(false)}
    onSubmit={handleSubmit}
    submitLabel="Save"
    cancelLabel="Cancel"
    isLoading={isSaving}
    submitDisabled={!isValid}
/>
```

---

## 🏷️ Status & State Components

### StatusBadge - Auto-colored Status
```tsx
<StatusBadge status="Active" />              // Green
<StatusBadge status="Pending" />             // Orange
<StatusBadge status="Rejected" />            // Red
<StatusBadge status="Custom" variant="info" /> // Blue
```

### LoadingState - Spinner
```tsx
<LoadingState />                             // Default
<LoadingState message="Loading data..." />   // With message
<LoadingState size="lg" />                   // sm|md|lg
<LoadingState fullScreen />                  // Full screen overlay
```

### EmptyState - No Data Message
```tsx
<EmptyState
    title="No drivers found"
    description="Get started by adding a driver"
    action={{
        label: "Add Driver",
        onClick: () => setDialogOpen(true)
    }}
/>
```

---

## 📊 Data Table

### Basic Table
```tsx
<DataTable
    data={items}
    columns={[
        { key: 'name', header: 'Name' },
        { key: 'email', header: 'Email' }
    ]}
    loading={isLoading}
/>
```

### Advanced Table
```tsx
<DataTable
    data={drivers}
    columns={[
        {
            key: 'name',
            header: 'Name',
            sortable: true,           // Enable sorting
            searchable: true,         // Include in search
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />
        },
        {
            key: 'actions',
            header: 'Actions',
            sortable: false,
            render: (row) => (
                <Button onClick={() => handleEdit(row)}>Edit</Button>
            )
        }
    ]}
    loading={isLoading}
    emptyMessage="No drivers found"
    emptyAction={{
        label: "Add Driver",
        onClick: () => setDialogOpen(true)
    }}
    onRowClick={(row) => navigate(`/drivers/${row.id}`)}
    showSearch={true}
    searchPlaceholder="Search drivers..."
/>
```

---

## 🎯 Complete Dialog Example

```tsx
const AddItemDialog = ({ open, onOpenChange, onSuccess }) => {
    const [formData, setFormData] = useState({ name: '', status: 'active' });
    const [isSaving, setIsSaving] = useState(false);
    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name) newErrors.name = 'Name is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setIsSaving(true);
        try {
            await api.create(formData);
            toast({ title: 'Success', description: 'Item added' });
            onSuccess();
            onOpenChange(false);
            setFormData({ name: '', status: 'active' });
        } catch (error) {
            toast({ title: 'Error', variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <DialogWrapper
            open={open}
            onOpenChange={onOpenChange}
            title="Add Item"
            description="Fill in the item details"
            size="md"
            footer={
                <ActionButtonGroup
                    onCancel={() => onOpenChange(false)}
                    onSubmit={handleSubmit}
                    isLoading={isSaving}
                />
            }
        >
            <div className="space-y-4">
                <FormField
                    label="Name"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    error={errors.name}
                />
                <FormSelect
                    label="Status"
                    name="status"
                    value={formData.status}
                    onValueChange={(val) => setFormData({...formData, status: val})}
                    options={[
                        { value: 'active', label: 'Active' },
                        { value: 'inactive', label: 'Inactive' }
                    ]}
                />
            </div>
        </DialogWrapper>
    );
};
```

---

## 🎯 Complete Page Example

```tsx
const ItemsPage = () => {
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        setIsLoading(true);
        try {
            const data = await api.getItems();
            setItems(data);
        } finally {
            setIsLoading(false);
        }
    };

    const columns = [
        { key: 'name', header: 'Name', sortable: true },
        { key: 'email', header: 'Email', sortable: true },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <StatusBadge status={row.status} />
        },
        {
            key: 'actions',
            header: 'Actions',
            sortable: false,
            render: (row) => (
                <Button onClick={() => handleEdit(row)}>Edit</Button>
            )
        }
    ];

    return (
        <Layout currentPageName="Items">
            <div className="space-y-6">
                <div className="flex justify-between">
                    <h1 className="text-3xl font-bold">Items</h1>
                    <Button onClick={() => setIsDialogOpen(true)}>
                        Add Item
                    </Button>
                </div>

                <DataTable
                    data={items}
                    columns={columns}
                    loading={isLoading}
                    emptyAction={{
                        label: "Add First Item",
                        onClick: () => setIsDialogOpen(true)
                    }}
                />
            </div>

            <AddItemDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                onSuccess={fetchItems}
            />
        </Layout>
    );
};
```

---

## 🎨 Common Patterns

### Pattern: Conditional Rendering
```tsx
{isLoading ? (
    <LoadingState />
) : items.length === 0 ? (
    <EmptyState title="No items" />
) : (
    <DataTable data={items} columns={columns} />
)}
```

### Pattern: Form State
```tsx
const [formData, setFormData] = useState({ name: '', email: '' });
const [errors, setErrors] = useState({});
const [isSaving, setIsSaving] = useState(false);
```

### Pattern: Dialog State
```tsx
const [isOpen, setIsOpen] = useState(false);
const [selectedItem, setSelectedItem] = useState(null);

// Open
<Button onClick={() => setIsOpen(true)}>Add</Button>

// Edit
<Button onClick={() => {
    setSelectedItem(item);
    setIsOpen(true);
}}>Edit</Button>
```

### Pattern: Error Handling
```tsx
try {
    await api.save(data);
    toast({ title: "Success" });
    onSuccess();
} catch (error) {
    console.error(error);
    toast({ title: "Error", variant: "destructive" });
}
```

---

## 🎨 Status Badge Colors (Auto-mapped)

| Status String | Color | Use Case |
|--------------|-------|----------|
| `Active` | 🟢 Green | Active items |
| `Inactive` | ⚪ Gray | Inactive items |
| `Pending` | 🟠 Orange | Awaiting action |
| `Pending Approval` | 🟠 Orange | Needs approval |
| `Approved` | 🟢 Green | Approved items |
| `Rejected` | 🔴 Red | Rejected items |
| `In Progress` | 🔵 Blue | Ongoing work |
| `Completed` | 🟢 Green | Finished work |
| `On Leave` | 🟡 Yellow | Away status |
| `In Maintenance` | 🟡 Yellow | Under maintenance |

---

## 📏 Size Options

### Dialog Sizes
- `sm` - 425px (small forms)
- `md` - 500px (default)
- `lg` - 600px (driver/vehicle forms)
- `xl` - 800px (complex forms)
- `2xl` - max-w-2xl (very large forms)

### Loading Sizes
- `sm` - 16px (inline)
- `md` - 32px (default)
- `lg` - 48px (full screen)

---

## 🔧 Customization

### Custom Button Variant
```tsx
<ActionButtonGroup
    submitVariant="destructive"  // Red button
    cancelVariant="ghost"        // Transparent
    submitClassName="bg-blue-600" // Custom color
/>
```

### Custom Table Cell
```tsx
{
    key: 'custom',
    header: 'Custom',
    render: (row) => (
        <div className="flex items-center gap-2">
            <Avatar src={row.avatar} />
            <span>{row.name}</span>
        </div>
    )
}
```

### Custom Empty Icon
```tsx
<EmptyState
    icon={<Users className="h-12 w-12 text-blue-500" />}
    title="No users"
/>
```

---

## ⚠️ Common Mistakes to Avoid

❌ **Wrong:** Different prop names
```tsx
<Dialog isOpen={isOpen} onClose={handleClose} />
```

✅ **Correct:** Standard prop names
```tsx
<DialogWrapper open={isOpen} onOpenChange={handleClose} />
```

---

❌ **Wrong:** Manual form fields
```tsx
<div>
    <Label>Name</Label>
    <Input value={name} onChange={handleChange} />
</div>
```

✅ **Correct:** Use FormField
```tsx
<FormField
    label="Name"
    value={name}
    onChange={handleChange}
/>
```

---

❌ **Wrong:** Manual status colors
```tsx
<Badge className="bg-green-100 text-green-800">Active</Badge>
```

✅ **Correct:** Use StatusBadge
```tsx
<StatusBadge status="Active" />
```

---

## 📚 Resources

- Full Documentation: `/Components/common/README.md`
- Architecture Guide: `/COMPONENT_ARCHITECTURE.md`
- Refactoring Summary: `/REFACTORING_SUMMARY.md`
- Examples: `/Components/*.refactored.tsx`

---

## 💡 Tips

1. **Always use TypeScript** - Get type safety and autocomplete
2. **Extract constants** - Define options arrays outside components
3. **Validate forms** - Check required fields before submit
4. **Handle errors** - Use try-catch and show user feedback
5. **Reset forms** - Clear form after successful submission
6. **Loading states** - Always show loading feedback
7. **Empty states** - Provide helpful empty state messages

---

**Version**: 2.0
**Last Updated**: December 2025
**Status**: ✅ Production Ready
