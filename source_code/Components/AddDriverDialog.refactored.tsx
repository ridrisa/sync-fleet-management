import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Driver } from '@/entities/Driver';
import { User } from '@/entities/User';
import { initiateWorkflow } from '@/services/workflowService';
import {
    DialogWrapper,
    ActionButtonGroup,
    FormField,
    FormSelect,
    SelectOption,
} from '@/components/common';

interface AddDriverDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onDriverAdded: () => void;
}

const NATIONALITY_OPTIONS: SelectOption[] = [
    { value: 'Saudi', label: 'Saudi' },
    { value: 'Pakistani', label: 'Pakistani' },
    { value: 'Indian', label: 'Indian' },
    { value: 'Bangladeshi', label: 'Bangladeshi' },
    { value: 'Filipino', label: 'Filipino' },
    { value: 'Egyptian', label: 'Egyptian' },
    { value: 'Other', label: 'Other' },
];

const POSITION_OPTIONS: SelectOption[] = [
    { value: 'Courier', label: 'Courier' },
    { value: 'Heavy-Duty Driver', label: 'Heavy-Duty Driver' },
    { value: 'Supervisor', label: 'Supervisor' },
    { value: 'Trainee', label: 'Trainee' },
];

/**
 * AddDriverDialog - Refactored to use reusable components
 *
 * This dialog demonstrates best practices for component composition:
 * - Uses DialogWrapper for consistent dialog structure
 * - Uses FormField for all input fields
 * - Uses FormSelect for dropdown fields
 * - Uses ActionButtonGroup for footer buttons
 * - Separated constants for better maintainability
 */
const AddDriverDialog: React.FC<AddDriverDialogProps> = ({
    open,
    onOpenChange,
    onDriverAdded,
}) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        employeeId: '',
        contactNumber: '',
        joiningDate: new Date().toISOString().split('T')[0],
        licenseNumber: '',
        licenseExpiryDate: '',
        visaNumber: '',
        iqamaNumber: '',
        nationality: 'Saudi',
        position: 'Courier',
        keetaId: '',
        hungerstationId: '',
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await User.me();
                setCurrentUser(user);
            } catch (error) {
                console.error('Failed to fetch current user:', error);
            }
        };
        if (open) {
            fetchUser();
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData({
            name: '',
            employeeId: '',
            contactNumber: '',
            joiningDate: new Date().toISOString().split('T')[0],
            licenseNumber: '',
            licenseExpiryDate: '',
            visaNumber: '',
            iqamaNumber: '',
            nationality: 'Saudi',
            position: 'Courier',
            keetaId: '',
            hungerstationId: '',
        });
    };

    const handleSubmit = async () => {
        // Validation
        if (!formData.name || !formData.employeeId || !formData.contactNumber || !formData.licenseNumber) {
            toast({
                title: 'Error',
                description: 'Please fill all required fields.',
                variant: 'destructive',
            });
            return;
        }

        if (!currentUser?.organizationId) {
            toast({
                title: 'Error',
                description: 'Cannot create driver without an organization.',
                variant: 'destructive',
            });
            return;
        }

        setIsSaving(true);
        try {
            // Create driver
            const driver = await Driver.create({
                ...formData,
                organizationId: currentUser.organizationId,
                keetaId: formData.keetaId ? parseInt(formData.keetaId) : undefined,
                hungerstationId: formData.hungerstationId ? parseInt(formData.hungerstationId) : undefined,
                status: 'Pending Onboarding',
            });

            // Initiate driver onboarding workflow
            const hrOfficer = (await User.filter({ role: 'HROfficer' }))[0];
            await initiateWorkflow({
                name: `Driver Onboarding - ${formData.name}`,
                type: 'Driver Onboarding',
                priority: 'High',
                initiatedById: currentUser.id,
                assignedToId: hrOfficer ? hrOfficer.id : currentUser.id,
                relatedEntityType: 'Driver',
                relatedEntityId: driver.id,
            });

            toast({
                title: 'Success',
                description: 'Driver added successfully and onboarding workflow initiated.',
            });

            onDriverAdded();
            onOpenChange(false);
            resetForm();
        } catch (error) {
            console.error('Failed to add driver:', error);
            toast({
                title: 'Error',
                description: 'Failed to add driver. Please try again.',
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
            title="Add New Driver"
            description="Add a new driver to the system and initiate onboarding workflow."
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
                {/* Basic Information */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="Full Name"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                    />
                    <FormField
                        label="Employee ID"
                        id="employeeId"
                        name="employeeId"
                        value={formData.employeeId}
                        onChange={handleInputChange}
                        required
                    />
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="Contact Number"
                        id="contactNumber"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        required
                    />
                    <FormField
                        label="Joining Date"
                        id="joiningDate"
                        name="joiningDate"
                        type="date"
                        value={formData.joiningDate}
                        onChange={handleInputChange}
                        required
                    />
                </div>

                {/* License Information */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="License Number"
                        id="licenseNumber"
                        name="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={handleInputChange}
                        required
                    />
                    <FormField
                        label="License Expiry Date"
                        id="licenseExpiryDate"
                        name="licenseExpiryDate"
                        type="date"
                        value={formData.licenseExpiryDate}
                        onChange={handleInputChange}
                    />
                </div>

                {/* Position and Nationality */}
                <div className="grid grid-cols-2 gap-4">
                    <FormSelect
                        label="Nationality"
                        name="nationality"
                        value={formData.nationality}
                        onValueChange={(value) => handleSelectChange('nationality', value)}
                        options={NATIONALITY_OPTIONS}
                    />
                    <FormSelect
                        label="Position"
                        name="position"
                        value={formData.position}
                        onValueChange={(value) => handleSelectChange('position', value)}
                        options={POSITION_OPTIONS}
                    />
                </div>

                {/* Government IDs */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="Visa Number"
                        id="visaNumber"
                        name="visaNumber"
                        value={formData.visaNumber}
                        onChange={handleInputChange}
                    />
                    <FormField
                        label="Iqama Number"
                        id="iqamaNumber"
                        name="iqamaNumber"
                        value={formData.iqamaNumber}
                        onChange={handleInputChange}
                    />
                </div>

                {/* Platform IDs */}
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        label="Keeta ID"
                        id="keetaId"
                        name="keetaId"
                        type="number"
                        value={formData.keetaId}
                        onChange={handleInputChange}
                        helperText="Optional platform identifier"
                    />
                    <FormField
                        label="HungerStation ID"
                        id="hungerstationId"
                        name="hungerstationId"
                        type="number"
                        value={formData.hungerstationId}
                        onChange={handleInputChange}
                        helperText="Optional platform identifier"
                    />
                </div>
            </div>
        </DialogWrapper>
    );
};

export default AddDriverDialog;
