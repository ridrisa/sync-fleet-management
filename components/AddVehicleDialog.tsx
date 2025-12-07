import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Vehicle } from '@/entities/Vehicle';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AddVehicleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onVehicleAdded: () => void;
}

const AddVehicleDialog: React.FC<AddVehicleDialogProps> = ({ open, onOpenChange, onVehicleAdded }) => {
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

    const handleSubmit = async () => {
        if (!formData.plateNumber || !formData.make || !formData.model || !formData.year) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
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
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Add New Vehicle</DialogTitle>
                    <DialogDescription>Fill in the details for the new vehicle.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="plateNumber" className="text-right">Plate Number</Label>
                        <Input id="plateNumber" name="plateNumber" value={formData.plateNumber} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="make" className="text-right">Make</Label>
                        <Input id="make" name="make" value={formData.make} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="model" className="text-right">Model</Label>
                        <Input id="model" name="model" value={formData.model} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="year" className="text-right">Year</Label>
                        <Input id="year" name="year" type="number" value={formData.year} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="vin" className="text-right">VIN</Label>
                        <Input id="vin" name="vin" value={formData.vin} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="insuranceExpiryDate" className="text-right">Insurance Expiry</Label>
                        <Input id="insuranceExpiryDate" name="insuranceExpiryDate" type="date" value={formData.insuranceExpiryDate} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="fuelType" className="text-right">Fuel Type</Label>
                        <Select name="fuelType" value={formData.fuelType} onValueChange={(value) => handleSelectChange('fuelType', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Petrol">Petrol</SelectItem>
                                <SelectItem value="Diesel">Diesel</SelectItem>
                                <SelectItem value="Electric">Electric</SelectItem>
                                <SelectItem value="Hybrid">Hybrid</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">Status</Label>
                        <Select name="status" value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="In Maintenance">In Maintenance</SelectItem>
                                <SelectItem value="Decommissioned">Decommissioned</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Vehicle
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddVehicleDialog;