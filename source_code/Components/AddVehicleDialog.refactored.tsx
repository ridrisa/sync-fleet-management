import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Vehicle } from '@/entities/Vehicle';
import {
    DialogWrapper,
    ActionButtonGroup,
    FormField,
    FormSelect,
    SelectOption,
} from '@/components/common';

interface AddVehicleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onVehicleAdded: () => void;
}

const FUEL_TYPE_OPTIONS: SelectOption[] = [
    { value: 'Petrol', label: 'Petrol' },
    { value: 'Diesel', label: 'Diesel' },
    { value: 'Electric', label: 'Electric' },
    { value: 'Hybrid', label: 'Hybrid' },
];

const STATUS_OPTIONS: SelectOption[] = [
    { value: 'Active', label: 'Active' },
    { value: 'In Maintenance', label: 'In Maintenance' },
    { value: 'Decommissioned', label: 'Decommissioned' },
];

/**
 * AddVehicleDialog - Refactored to use reusable components
 *
 * Demonstrates clean, composable dialog structure with consistent patterns.
 */
const AddVehicleDialog: React.FC<AddVehicleDialogProps> = ({
    open,
    onOpenChange,
    onVehicleAdded,
}) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        plateNumber: '',
        make: '',
        model: '',
        year: '',
        vin: '',
        insuranceExpiryDate: '',
        status: 'Active',
        fuelType: 'Petrol',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData({
            plateNumber: '',
            make: '',
            model: '',
            year: '',
            vin: '',
            insuranceExpiryDate: '',
            status: 'Active',
            fuelType: 'Petrol',
        });
    };

    const handleSubmit = async () => {
        // Validation
        if (!formData.plateNumber || !formData.make || !formData.model || !formData.year) {
            toast({
                title: 'Error',
                description: 'Please fill all required fields.',
                variant: 'destructive',
            });
            return;
        }

        setIsSaving(true);
        try {
            await Vehicle.create({
                ...formData,
                year: parseInt(formData.year),
            });

            toast({
                title: 'Success',
                description: 'New vehicle has been added.',
            });

            onVehicleAdded();
            onOpenChange(false);
            resetForm();
        } catch (error) {
            console.error('Failed to add vehicle:', error);
            toast({
                title: 'Error',
                description: 'Failed to add new vehicle. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <DialogWrapper
            open={open}
            onOpenChange={onOpenChange}
            title="Add New Vehicle"
            description="Fill in the details for the new vehicle."
            size="md"
            footer={
                <ActionButtonGroup
                    onCancel={() => onOpenChange(false)}
                    onSubmit={handleSubmit}
                    submitLabel="Save Vehicle"
                    isLoading={isSaving}
                />
            }
        >
            <div className="grid gap-4 py-4">
                <FormField
                    label="Plate Number"
                    id="plateNumber"
                    name="plateNumber"
                    value={formData.plateNumber}
                    onChange={handleInputChange}
                    required
                />

                <FormField
                    label="Make"
                    id="make"
                    name="make"
                    value={formData.make}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Toyota, Honda"
                />

                <FormField
                    label="Model"
                    id="model"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g., Camry, Civic"
                />

                <FormField
                    label="Year"
                    id="year"
                    name="year"
                    type="number"
                    value={formData.year}
                    onChange={handleInputChange}
                    required
                    min="1900"
                    max={new Date().getFullYear().toString()}
                />

                <FormField
                    label="VIN"
                    id="vin"
                    name="vin"
                    value={formData.vin}
                    onChange={handleInputChange}
                    placeholder="Vehicle Identification Number"
                />

                <FormField
                    label="Insurance Expiry Date"
                    id="insuranceExpiryDate"
                    name="insuranceExpiryDate"
                    type="date"
                    value={formData.insuranceExpiryDate}
                    onChange={handleInputChange}
                />

                <FormSelect
                    label="Fuel Type"
                    name="fuelType"
                    value={formData.fuelType}
                    onValueChange={(value) => handleSelectChange('fuelType', value)}
                    options={FUEL_TYPE_OPTIONS}
                />

                <FormSelect
                    label="Status"
                    name="status"
                    value={formData.status}
                    onValueChange={(value) => handleSelectChange('status', value)}
                    options={STATUS_OPTIONS}
                />
            </div>
        </DialogWrapper>
    );
};

export default AddVehicleDialog;
