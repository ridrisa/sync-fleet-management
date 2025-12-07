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
import { LeaveRequest } from '@/entities/LeaveRequest';
import { Driver } from '@/entities/Driver';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { initiateWorkflow } from '@/services/workflowService';
import { differenceInDays } from 'date-fns';

interface AddLeaveRequestDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRequestAdded: () => void;
}

const AddLeaveRequestDialog: React.FC<AddLeaveRequestDialogProps> = ({ open, onOpenChange, onRequestAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        driverId: '',
        leaveType: 'Annual',
        startDate: '',
        endDate: '',
        reason: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [driverList, user] = await Promise.all([Driver.list(), User.me()]);
                setDrivers(driverList);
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
        if (!formData.driverId || !formData.startDate || !formData.endDate) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            const selectedDriver = await Driver.get(formData.driverId);
            const leaveDuration = differenceInDays(new Date(formData.endDate), new Date(formData.startDate)) + 1;

            if (leaveDuration <= 0) {
                toast({ title: 'Validation Failed', description: 'End date must be after the start date.', variant: 'destructive' });
                setIsSaving(false);
                return;
            }

            // Validation: Check leave balance
            if (formData.leaveType === 'Annual' && leaveDuration > selectedDriver.annualLeaveBalance) {
                toast({
                    title: 'Insufficient Balance',
                    description: `Driver has only ${selectedDriver.annualLeaveBalance} annual leave days remaining.`,
                    variant: 'destructive',
                });
                setIsSaving(false);
                return;
            }

            if (formData.leaveType === 'Sick' && leaveDuration > selectedDriver.sickLeaveBalance) {
                toast({
                    title: 'Insufficient Balance',
                    description: `Driver has only ${selectedDriver.sickLeaveBalance} sick leave days remaining.`,
                    variant: 'destructive',
                });
                setIsSaving(false);
                return;
            }

            const leaveRequest = await LeaveRequest.create({
                ...formData,
                driverName: `${selectedDriver.firstName} ${selectedDriver.lastName}`,
                supervisorId: currentUser.id,
                status: 'Pending Approval',
            });

            // Initiate workflow
            const hrOfficer = (await User.filter({ role: 'HROfficer' }))[0];
            if (selectedDriver && currentUser) {
                await initiateWorkflow({
                    name: `Leave Request for ${selectedDriver.firstName} ${selectedDriver.lastName}`,
                    type: 'Leave Approval',
                    initiatedById: currentUser.id,
                    assignedToId: hrOfficer ? hrOfficer.id : currentUser.id, // Assign to HR or supervisor
                    relatedEntityType: 'LeaveRequest',
                    relatedEntityId: leaveRequest.id,
                });
            }

            toast({
                title: 'Success',
                description: 'New leave request has been submitted.',
            });
            onRequestAdded();
            onOpenChange(false);
            // Reset form
        } catch (error) {
            console.error('Failed to add leave request:', error);
            toast({
                title: 'Error',
                description: 'Failed to submit leave request. Please try again.',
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
                    <DialogTitle>New Leave Request</DialogTitle>
                    <DialogDescription>Fill in the details for the leave application.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="driverId" className="text-right">Driver</Label>
                        <Select name="driverId" onValueChange={(value) => handleSelectChange('driverId', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select a driver" />
                            </SelectTrigger>
                            <SelectContent>
                                {drivers.map(driver => (
                                    <SelectItem key={driver.id} value={driver.id}>{driver.firstName} {driver.lastName}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="leaveType" className="text-right">Leave Type</Label>
                        <Select name="leaveType" value={formData.leaveType} onValueChange={(value) => handleSelectChange('leaveType', value)}>
                            <SelectTrigger className="col-span-3">
                                <SelectValue placeholder="Select leave type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Annual">Annual</SelectItem>
                                <SelectItem value="Sick">Sick</SelectItem>
                                <SelectItem value="Emergency">Emergency</SelectItem>
                                <SelectItem value="Unpaid">Unpaid</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="startDate" className="text-right">Start Date</Label>
                        <Input id="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="endDate" className="text-right">End Date</Label>
                        <Input id="endDate" name="endDate" type="date" value={formData.endDate} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="reason" className="text-right">Reason</Label>
                        <Textarea id="reason" name="reason" value={formData.reason} onChange={handleInputChange} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving} className="bg-amber-600 hover:bg-amber-700">
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Request
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddLeaveRequestDialog;