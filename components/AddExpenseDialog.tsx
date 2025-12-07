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
import { Expense } from '@/entities/Expense';
import { Driver } from '@/entities/Driver';
import { Vehicle } from '@/entities/Vehicle';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { initiateWorkflow } from '@/services/workflowService';

interface AddExpenseDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onExpenseAdded: () => void;
}

const AddExpenseDialog: React.FC<AddExpenseDialogProps> = ({ open, onOpenChange, onExpenseAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        expenseType: 'Fuel',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        driverId: '',
        vehicleId: '',
        receiptUrl: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [driverList, vehicleList, user] = await Promise.all([
                    Driver.list(),
                    Vehicle.list(),
                    User.me()
                ]);
                setDrivers(driverList);
                setVehicles(vehicleList);
                setCurrentUser(user);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            }
        };
        if (open) {
            fetchData();
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.expenseType || !formData.amount || !formData.date) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            const expense = await Expense.create({
                submittedById: currentUser.id,
                expenseType: formData.expenseType,
                amount: parseFloat(formData.amount),
                date: formData.date,
                description: formData.description,
                driverId: formData.driverId || undefined,
                vehicleId: formData.vehicleId || undefined,
                receiptUrl: formData.receiptUrl || undefined,
                status: 'Pending Approval',
            });

            // Initiate workflow
            const supervisor = (await User.filter({ role: 'Supervisor' }))[0]; // Simple logic to find a supervisor
            if (supervisor && currentUser) {
                await initiateWorkflow({
                    name: `Expense Claim - ${formData.expenseType}`,
                    type: 'Expense Approval',
                    initiatedById: currentUser.id,
                    assignedToId: supervisor.id,
                    relatedEntityType: 'Expense',
                    relatedEntityId: expense.id,
                });
            }

            toast({
                title: 'Success',
                description: 'Expense has been submitted for approval.',
            });
            onExpenseAdded();
            onOpenChange(false);
            setFormData({
                expenseType: 'Fuel',
                amount: '',
                date: new Date().toISOString().split('T')[0],
                description: '',
                driverId: '',
                vehicleId: '',
                receiptUrl: '',
            });
        } catch (error) {
            console.error('Failed to add expense:', error);
            toast({
                title: 'Error',
                description: 'Failed to submit expense. Please try again.',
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
                    <DialogTitle>Add New Expense</DialogTitle>
                    <DialogDescription>Submit a new expense for approval.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="expenseType" className="text-right">Type</Label>
                        <Select name="expenseType" value={formData.expenseType} onValueChange={(value) => handleSelectChange('expenseType', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Fuel">Fuel</SelectItem>
                                <SelectItem value="Maintenance">Maintenance</SelectItem>
                                <SelectItem value="Fine">Fine</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">Amount</Label>
                        <Input id="amount" name="amount" type="number" step="0.01" value={formData.amount} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="date" className="text-right">Date</Label>
                        <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="driverId" className="text-right">Driver</Label>
                        <Select name="driverId" value={formData.driverId} onValueChange={(value) => handleSelectChange('driverId', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Optional - Select driver" />
                            </SelectTrigger>
                            <SelectContent>
                                {drivers.map(driver => (
                                    <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="vehicleId" className="text-right">Vehicle</Label>
                        <Select name="vehicleId" value={formData.vehicleId} onValueChange={(value) => handleSelectChange('vehicleId', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Optional - Select vehicle" />
                            </SelectTrigger>
                            <SelectContent>
                                {vehicles.map(vehicle => (
                                    <SelectItem key={vehicle.id} value={vehicle.id}>{vehicle.plateNumber} - {vehicle.make} {vehicle.model}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="receiptUrl" className="text-right">Receipt URL</Label>
                        <Input id="receiptUrl" name="receiptUrl" value={formData.receiptUrl} onChange={handleInputChange} className="col-span-3" placeholder="Optional receipt link" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right">Description</Label>
                        <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving} className="bg-amber-600 hover:bg-amber-700">
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Expense
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddExpenseDialog;