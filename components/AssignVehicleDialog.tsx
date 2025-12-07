import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { VehicleAssignment } from '@/entities/VehicleAssignment';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AssignVehicleDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onAssign: () => void;
    driverId?: string;
    vehicleId?: string;
}

const AssignVehicleDialog: React.FC<AssignVehicleDialogProps> = ({ open, onOpenChange, onAssign, driverId, vehicleId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [availableDrivers, setAvailableDrivers] = useState<any[]>([]);
    const [availableVehicles, setAvailableVehicles] = useState<any[]>([]);
    const [selectedDriverId, setSelectedDriverId] = useState(driverId || '');
    const [selectedVehicleId, setSelectedVehicleId] = useState(vehicleId || '');

    useEffect(() => {
        const fetchData = async () => {
            if (!open) return;
            try {
                const [allDrivers, allVehicles, assignments] = await Promise.all([
                    Driver.list(),
                    Vehicle.list(),
                    VehicleAssignment.filter({ isActive: true }),
                ]);

                const assignedDriverIds = assignments.map(a => a.driverId);
                const assignedVehicleIds = assignments.map(a => a.vehicleId);

                const drivers = allDrivers.filter(d => d.status === 'Active' && !assignedDriverIds.includes(d.id));
                const vehicles = allVehicles.filter(v => v.status === 'Active' && !assignedVehicleIds.includes(v.id));

                setAvailableDrivers(drivers);
                setAvailableVehicles(vehicles);
            } catch (error) {
                console.error("Failed to fetch available drivers/vehicles:", error);
                toast({ title: 'Error', description: 'Could not load data.', variant: 'destructive' });
            }
        };
        fetchData();
    }, [open, toast]);

    const handleSubmit = async () => {
        if (!selectedDriverId || !selectedVehicleId) {
            toast({ title: 'Error', description: 'Please select both a driver and a vehicle.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            const existingAssignments = await VehicleAssignment.filter({
                $or: [{ driverId: selectedDriverId }, { vehicleId: selectedVehicleId }],
                isActive: true,
            });

            for (const assignment of existingAssignments) {
                await VehicleAssignment.update(assignment.id, { isActive: false, returnDate: new Date().toISOString() });
            }

            await VehicleAssignment.create({
                driverId: selectedDriverId,
                vehicleId: selectedVehicleId,
                assignmentDate: new Date().toISOString(),
                isActive: true,
            });

            toast({
                title: 'Success',
                description: 'Vehicle has been assigned.',
            });
            onAssign();
            onOpenChange(false);
            setSelectedDriverId('');
            setSelectedVehicleId('');
        } catch (error) {
            console.error('Failed to assign vehicle:', error);
            toast({
                title: 'Error',
                description: 'Failed to assign vehicle. Please try again.',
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
                    <DialogTitle>Assign Vehicle</DialogTitle>
                    <DialogDescription>Assign an available vehicle to an active driver.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="driver" className="text-right">Driver</Label>
                        <Select
                            value={selectedDriverId}
                            onValueChange={setSelectedDriverId}
                            disabled={!!driverId}
                        >
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Select a driver" /></SelectTrigger>
                            <SelectContent>
                                {availableDrivers.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="vehicle" className="text-right">Vehicle</Label>
                        <Select
                            value={selectedVehicleId}
                            onValueChange={setSelectedVehicleId}
                            disabled={!!vehicleId}
                        >
                            <SelectTrigger className="col-span-3"><SelectValue placeholder="Select a vehicle" /></SelectTrigger>
                            <SelectContent>
                                {availableVehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.make} {v.model} ({v.plateNumber})</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Assign
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AssignVehicleDialog;