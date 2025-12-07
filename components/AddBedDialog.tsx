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
import { Bed } from '@/entities/Bed';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AddBedDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onBedAdded: () => void;
    roomId: string;
}

const AddBedDialog: React.FC<AddBedDialogProps> = ({ open, onOpenChange, onBedAdded, roomId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState<{
        bedIdentifier: string;
        status: 'Available' | 'Occupied' | 'Maintenance';
    }>({
        bedIdentifier: '',
        status: 'Available',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.bedIdentifier) {
            toast({ title: 'Error', description: 'Please fill bed identifier.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Bed.create({
                bedIdentifier: formData.bedIdentifier,
                status: formData.status,
                roomId,
            });
            toast({
                title: 'Success',
                description: 'New bed has been added.',
            });
            onBedAdded();
            onOpenChange(false);
            setFormData({ bedIdentifier: '', status: 'Available' });
        } catch (error) {
            console.error('Failed to add bed:', error);
            toast({
                title: 'Error',
                description: 'Failed to add bed. Please try again.',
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
                    <DialogTitle>Add New Bed</DialogTitle>
                    <DialogDescription>Create a new bed in this room.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="bedIdentifier" className="text-right">Identifier</Label>
                        <Input id="bedIdentifier" name="bedIdentifier" value={formData.bedIdentifier} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">Status</Label>
                        <Select name="status" value={formData.status} onValueChange={(value: string) => handleSelectChange('status', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Available">Available</SelectItem>
                                <SelectItem value="Occupied">Occupied</SelectItem>
                                <SelectItem value="Maintenance">Maintenance</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Bed
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddBedDialog;