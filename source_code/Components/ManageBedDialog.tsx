import React, { useState, useEffect } from 'react';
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
import { Driver } from '@/entities/Driver';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface ManageBedDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onBedUpdated: () => void;
    bed: any;
}

const ManageBedDialog: React.FC<ManageBedDialogProps> = ({ open, onOpenChange, onBedUpdated, bed }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        bedIdentifier: '',
        status: 'Available',
        occupantDriverId: 'none',
    });

    useEffect(() => {
        if (bed) {
            setFormData({
                bedIdentifier: bed.bedIdentifier || '',
                status: bed.status || 'Available',
                occupantDriverId: bed.occupantDriverId || 'none',
            });
        }
    }, [bed]);

    useEffect(() => {
        const fetchDrivers = async () => {
            try {
                const driverList = await Driver.list();
                setDrivers(driverList);
            } catch (error) {
                console.error("Failed to fetch drivers:", error);
            }
        };
        if (open) {
            fetchDrivers();
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));

        // Auto-update status based on occupant
        if (name === 'occupantDriverId') {
            if (value !== 'none') {
                setFormData((prev) => ({ ...prev, status: 'Occupied' }));
            } else {
                setFormData((prev) => ({ ...prev, status: 'Available' }));
            }
        }
    };

    const handleSubmit = async () => {
        if (!formData.bedIdentifier) {
            toast({ title: 'Error', description: 'Please fill bed identifier.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Bed.update(bed.id, {
                bedIdentifier: formData.bedIdentifier,
                status: formData.status,
                occupantDriverId: formData.occupantDriverId !== 'none' ? formData.occupantDriverId : undefined,
            });
            toast({
                title: 'Success',
                description: 'Bed has been updated.',
            });
            onBedUpdated();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update bed:', error);
            toast({
                title: 'Error',
                description: 'Failed to update bed. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsSaving(false);
        }
    };

    if (!bed) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Manage Bed</DialogTitle>
                    <DialogDescription>Update bed details and assignment.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="bedIdentifier" className="text-right">Identifier</Label>
                        <Input id="bedIdentifier" name="bedIdentifier" value={formData.bedIdentifier} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="status" className="text-right">Status</Label>
                        <Select name="status" value={formData.status} onValueChange={(value) => handleSelectChange('status', value)}>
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
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="occupantDriverId" className="text-right">Occupant</Label>
                        <Select name="occupantDriverId" value={formData.occupantDriverId} onValueChange={(value) => handleSelectChange('occupantDriverId', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select driver (optional)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No occupant</SelectItem>
                                {drivers.map(driver => (
                                    <SelectItem key={driver.id} value={driver.id}>{driver.name} ({driver.employeeId})</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Update Bed
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ManageBedDialog;