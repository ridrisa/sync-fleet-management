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
import { Apartment } from '@/entities/Apartment';
import { Loader2 } from 'lucide-react';

interface AddApartmentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onApartmentAdded: () => void;
    accommodationId: string;
}

const AddApartmentDialog: React.FC<AddApartmentDialogProps> = ({ open, onOpenChange, onApartmentAdded, accommodationId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        apartmentNumber: '',
        floor: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.apartmentNumber) {
            toast({ title: 'Error', description: 'Please fill apartment number.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Apartment.create({
                apartmentNumber: formData.apartmentNumber,
                floor: formData.floor ? parseInt(formData.floor) : undefined,
                accommodationId,
            });
            toast({
                title: 'Success',
                description: 'New apartment has been added.',
            });
            onApartmentAdded();
            onOpenChange(false);
            setFormData({ apartmentNumber: '', floor: '' });
        } catch (error) {
            console.error('Failed to add apartment:', error);
            toast({
                title: 'Error',
                description: 'Failed to add apartment. Please try again.',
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
                    <DialogTitle>Add New Apartment</DialogTitle>
                    <DialogDescription>Create a new apartment in this building.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="apartmentNumber" className="text-right">Number</Label>
                        <Input id="apartmentNumber" name="apartmentNumber" value={formData.apartmentNumber} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="floor" className="text-right">Floor</Label>
                        <Input id="floor" name="floor" type="number" value={formData.floor} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Apartment
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddApartmentDialog;