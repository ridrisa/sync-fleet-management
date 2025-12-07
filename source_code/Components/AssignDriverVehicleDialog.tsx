"use client";

import React, { useState, useEffect } from 'react';
import { Order } from '@/entities/Order';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const AssignDriverVehicleDialog = ({ isOpen, onOpenChange, order, drivers, vehicles, onSuccess }) => {
    const { toast } = useToast();
    const [assignedDriverId, setAssignedDriverId] = useState(order?.assignedDriverId || '');
    const [assignedVehicleId, setAssignedVehicleId] = useState(order?.vehicleId || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (order) {
            setAssignedDriverId(order.assignedDriverId || '');
            setAssignedVehicleId(order.vehicleId || '');
        }
    }, [order]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!assignedDriverId || !assignedVehicleId) {
            toast({ title: "Error", description: "Please select both a driver and a vehicle.", variant: "destructive" });
            return;
        }
        setIsSubmitting(true);
        try {
            const updatedOrder = await Order.update(order.id, {
                assignedDriverId,
                vehicleId: assignedVehicleId,
                status: 'Assigned'
            });

            toast({ title: "Success", description: "Driver and vehicle assigned successfully." });
            onSuccess({ ...order, ...updatedOrder });
            onOpenChange(false);
        } catch (error) {
            console.error("Failed to assign driver/vehicle:", error);
            toast({ title: "Error", description: "Failed to update order.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const availableDrivers = drivers.filter(d => d.status === 'Active');
    const availableVehicles = vehicles.filter(v => v.status === 'Active');

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Assign Driver & Vehicle to Order #{order?.id.slice(-6).toUpperCase()}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-6 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="driver">Assign Driver</Label>
                            <Select value={assignedDriverId} onValueChange={setAssignedDriverId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an available driver" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableDrivers.map(driver => (
                                        <SelectItem key={driver.id} value={driver.id}>{driver.name} ({driver.employeeId})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="vehicle">Assign Vehicle</Label>
                            <Select value={assignedVehicleId} onValueChange={setAssignedVehicleId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an available vehicle" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableVehicles.map(vehicle => (
                                        <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.make} {vehicle.model} ({vehicle.plateNumber})</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default AssignDriverVehicleDialog;