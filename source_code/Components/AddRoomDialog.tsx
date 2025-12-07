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
import { Room } from '@/entities/Room';
import { Loader2 } from 'lucide-react';

interface AddRoomDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRoomAdded: () => void;
    apartmentId: string;
}

const AddRoomDialog: React.FC<AddRoomDialogProps> = ({ open, onOpenChange, onRoomAdded, apartmentId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        roomIdentifier: '',
        capacity: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.roomIdentifier || !formData.capacity) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Room.create({
                roomIdentifier: formData.roomIdentifier,
                capacity: parseInt(formData.capacity),
                apartmentId,
            });
            toast({
                title: 'Success',
                description: 'New room has been added.',
            });
            onRoomAdded();
            onOpenChange(false);
            setFormData({ roomIdentifier: '', capacity: '' });
        } catch (error) {
            console.error('Failed to add room:', error);
            toast({
                title: 'Error',
                description: 'Failed to add room. Please try again.',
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
                    <DialogTitle>Add New Room</DialogTitle>
                    <DialogDescription>Create a new room in this apartment.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="roomIdentifier" className="text-right">Name</Label>
                        <Input id="roomIdentifier" name="roomIdentifier" value={formData.roomIdentifier} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="capacity" className="text-right">Capacity</Label>
                        <Input id="capacity" name="capacity" type="number" value={formData.capacity} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Room
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddRoomDialog;