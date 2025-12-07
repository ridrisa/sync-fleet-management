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
import { LoanRequest } from '@/entities/LoanRequest';
import { Driver } from '@/entities/Driver';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import { initiateWorkflow } from '@/services/workflowService';

interface AddLoanRequestDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRequestAdded: () => void;
}

const AddLoanRequestDialog: React.FC<AddLoanRequestDialogProps> = ({ open, onOpenChange, onRequestAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const { isLoggedIn } = useAppLevelAuth();
    const [formData, setFormData] = useState({
        driverId: '',
        amount: '',
        installments: '',
        reason: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            setIsLoadingData(true);
            try {
                const [driverList, user] = await Promise.all([Driver.list(), User.me()]);
                setDrivers(driverList);
                setCurrentUser(user);
            } catch (error) {
                console.error("Failed to fetch data:", error);
                toast({
                    title: 'Error',
                    description: 'Could not load necessary data. Please try again.',
                    variant: 'destructive',
                });
            } finally {
                setIsLoadingData(false);
            }
        };
        if (open && isLoggedIn) {
            fetchData();
        }
    }, [open, isLoggedIn]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.driverId || !formData.amount || !formData.installments) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }

        setIsSaving(true);
        try {
            // Validation: Check for existing active loans
            const existingLoans = await LoanRequest.filter({ driverId: formData.driverId, repaymentStatus: 'Ongoing' });
            if (existingLoans.length > 0) {
                toast({
                    title: 'Validation Failed',
                    description: 'This driver already has an active loan. A new loan cannot be requested until the existing one is paid off.',
                    variant: 'destructive',
                });
                setIsSaving(false);
                return;
            }

            const selectedDriver = drivers.find(d => d.id === formData.driverId);
            if (!selectedDriver || !currentUser) {
                throw new Error("Driver or user data not available.");
            }
            const loanRequest = await LoanRequest.create({
                driverId: formData.driverId,
                driverName: `${selectedDriver.firstName} ${selectedDriver.lastName}`,
                supervisorId: currentUser.id,
                amount: parseFloat(formData.amount),
                installments: parseInt(formData.installments),
                reason: formData.reason,
                status: 'Pending Approval',
                repaymentStatus: 'Ongoing',
            });

            // Initiate workflow
            const financeOfficer = (await User.filter({ role: 'FinanceOfficer' }))[0];
            if (selectedDriver && currentUser) {
                await initiateWorkflow({
                    name: `Loan Request for ${selectedDriver.firstName} ${selectedDriver.lastName}`,
                    type: 'Loan Processing',
                    initiatedById: currentUser.id,
                    assignedToId: financeOfficer ? financeOfficer.id : currentUser.id, // Assign to Finance Officer or supervisor
                    relatedEntityType: 'LoanRequest',
                    relatedEntityId: loanRequest.id,
                });
            }

            toast({
                title: 'Success',
                description: 'New loan request has been submitted.',
            });
            onRequestAdded();
            onOpenChange(false);
            setFormData({ driverId: '', amount: '', installments: '', reason: '' });
        } catch (error) {
            console.error('Failed to add loan request:', error);
            toast({
                title: 'Error',
                description: 'Failed to submit loan request. Please try again.',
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
                    <DialogTitle>New Loan Request</DialogTitle>
                    <DialogDescription>Fill in the details for the loan application.</DialogDescription>
                </DialogHeader>
                {isLoadingData ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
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
                            <Label htmlFor="amount" className="text-right">Amount</Label>
                            <Input id="amount" name="amount" type="number" value={formData.amount} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="installments" className="text-right">Installments</Label>
                            <Input id="installments" name="installments" type="number" value={formData.installments} onChange={handleInputChange} className="col-span-3" />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="reason" className="text-right">Reason</Label>
                            <Textarea id="reason" name="reason" value={formData.reason} onChange={handleInputChange} className="col-span-3" />
                        </div>
                    </div>
                )}
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving || isLoadingData} className="bg-amber-600 hover:bg-amber-700">
                        {(isSaving || isLoadingData) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Submit Request
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddLoanRequestDialog;