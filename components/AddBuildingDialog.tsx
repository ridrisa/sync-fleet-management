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
import { Accommodation } from '@/entities/Accommodation';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AddBuildingDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onBuildingAdded: () => void;
}

const AddBuildingDialog: React.FC<AddBuildingDialogProps> = ({ open, onOpenChange, onBuildingAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        name: '',
        city: 'Riyadh',
        address: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.name || !formData.city) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Accommodation.create(formData);
            toast({
                title: 'Success',
                description: 'New accommodation building has been added.',
            });
            onBuildingAdded();
            onOpenChange(false);
            setFormData({
                name: '',
                city: 'Riyadh',
                address: '',
            });
        } catch (error) {
            console.error('Failed to add building:', error);
            toast({
                title: 'Error',
                description: 'Failed to add building. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Building</DialogTitle>
                    <DialogDescription>Create a new accommodation facility.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">Name</Label>
                        <Input id="name" name="name" value={formData.name} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="city" className="text-right">City</Label>
                        <Select name="city" value={formData.city} onValueChange={(value) => handleSelectChange('city', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Riyadh">Riyadh</SelectItem>
                                <SelectItem value="Jeddah">Jeddah</SelectItem>
                                <SelectItem value="Dammam">Dammam</SelectItem>
                                <SelectItem value="Mecca">Mecca</SelectItem>
                                <SelectItem value="Medina">Medina</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="address" className="text-right">Address</Label>
                        <Input id="address" name="address" value={formData.address} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Building
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddBuildingDialog;