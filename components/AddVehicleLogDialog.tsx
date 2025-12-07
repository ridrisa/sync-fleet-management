import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { VehicleLog } from '@/entities/VehicleLog';
import { Vehicle } from '@/entities/Vehicle';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { initiateWorkflow } from '@/services/workflowService';

interface AddVehicleLogDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onLogAdded: () => void;
    vehicleId?: string;
}

const AddVehicleLogDialog: React.FC<AddVehicleLogDialogProps> = ({ open, onOpenChange, onLogAdded, vehicleId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        vehicleId: vehicleId || '',
        dateTime: new Date().toISOString().slice(0, 16),
        mileage: '',
        logType: 'Fueling',
        notes: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [vehicleData, userData] = await Promise.all([
                    Vehicle.list(),
                    User.me()
                ]);
                setVehicles(vehicleData);
                setCurrentUser(userData);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };
        if (open) {
            fetchData();
            if (vehicleId) {
                setFormData(prev => ({ ...prev, vehicleId }));
            }
        }
    }, [open, vehicleId]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.vehicleId || !formData.mileage || !formData.logType) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }

        setIsSaving(true);
        try {
            const vehicleLog = await VehicleLog.create({
                ...formData,
                mileage: parseFloat(formData.mileage),
            });

            // If this is a maintenance log, initiate maintenance workflow
            if (formData.logType === 'Maintenance' && currentUser) {
                const vehicle = vehicles.find(v => v.id === formData.vehicleId);
                const fleetManager = (await User.filter({ role: 'FleetManager' }))[0];

                await initiateWorkflow({
                    name: `Vehicle Maintenance - ${vehicle?.plateNumber || 'Unknown Vehicle'}`,
                    type: 'Vehicle Maintenance',
                    priority: 'Medium',
                    initiatedById: currentUser.id,
                    assignedToId: fleetManager ? fleetManager.id : currentUser.id,
                    relatedEntityType: 'Vehicle',
                    relatedEntityId: formData.vehicleId,
                    notes: formData.notes,
                });
            }

            toast({
                title: 'Success',
                description: `Vehicle log added successfully${formData.logType === 'Maintenance' ? ' and maintenance workflow initiated' : ''}.`,
            });
            onLogAdded();
            onOpenChange(false);
            setFormData({
                vehicleId: vehicleId || '',
                dateTime: new Date().toISOString().slice(0, 16),
                mileage: '',
                logType: 'Fueling',
                notes: '',
            });
        } catch (error) {
            console.error('Failed to add vehicle log:', error);
            toast({
                title: 'Error',
                description: 'Failed to add vehicle log. Please try again.',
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
                    <DialogTitle>Add Vehicle Log</DialogTitle>
                    <DialogDescription>Record a new vehicle log entry.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="vehicleId" className="text-right">Vehicle *</Label>
                        <Select name="vehicleId" value={formData.vehicleId} onValueChange={(value) => handleSelectChange('vehicleId', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select vehicle" />
                            </SelectTrigger>
                            <SelectContent>
                                {vehicles.map(vehicle => (
                                    <SelectItem key={vehicle.id} value={vehicle.id}>
                                        {vehicle.plateNumber} - {vehicle.make} {vehicle.model}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="dateTime" className="text-right">Date & Time *</Label>
                        <Input id="dateTime" name="dateTime" type="datetime-local" value={formData.dateTime} onChange={handleInputChange} className="col-span-3" />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="mileage" className="text-right">Mileage *</Label>
                        <Input id="mileage" name="mileage" type="number" value={formData.mileage} onChange={handleInputChange} className="col-span-3" />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="logType" className="text-right">Log Type *</Label>
                        <Select name="logType" value={formData.logType} onValueChange={(value) => handleSelectChange('logType', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Fueling">Fueling</SelectItem>
                                <SelectItem value="Maintenance">Maintenance</SelectItem>
                                <SelectItem value="Check-out">Check-out</SelectItem>
                                <SelectItem value="Check-in">Check-in</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="notes" className="text-right pt-2">Notes</Label>
                        <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} className="col-span-3" placeholder="Additional notes..." />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Add Log
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddVehicleLogDialog;