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
import { useToast } from '@/components/ui/use-toast';
import { LoanRequest } from '@/entities/LoanRequest';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoanRequestDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    request: any;
    onRequestUpdated: () => void;
}

const LoanRequestDetailDialog: React.FC<LoanRequestDetailDialogProps> = ({ open, onOpenChange, request, onRequestUpdated }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const [paymentAmount, setPaymentAmount] = useState('');
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await User.me();
                setCurrentUser(user);
            } catch (error) {
                console.error("Failed to fetch current user:", error);
            }
        };
        if (open) {
            fetchUser();
        }
    }, [open]);

    const canApprove = currentUser && (currentUser.role === 'admin' || currentUser.role === 'Supervisor' || currentUser.role === 'FinanceOfficer');

    const handleStatusUpdate = async (status: 'Approved' | 'Rejected') => {
        setIsUpdating(true);
        try {
            await LoanRequest.update(request.id, { status });
            toast({
                title: 'Success',
                description: `Loan request has been ${status.toLowerCase()}.`,
            });
            onRequestUpdated();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update loan request:', error);
            toast({
                title: 'Error',
                description: 'Failed to update loan request. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const handlePayment = async () => {
        if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
            toast({ title: 'Error', description: 'Please enter a valid payment amount.', variant: 'destructive' });
            return;
        }

        setIsUpdating(true);
        try {
            const newPaidAmount = (request.paidAmount || 0) + parseFloat(paymentAmount);
            const repaymentStatus = newPaidAmount >= request.amount ? 'Paid Off' : 'Ongoing';

            await LoanRequest.update(request.id, {
                paidAmount: newPaidAmount,
                repaymentStatus
            });

            toast({
                title: 'Success',
                description: `Payment of $${paymentAmount} recorded successfully.`,
            });
            onRequestUpdated();
            setPaymentAmount('');
        } catch (error) {
            console.error('Failed to record payment:', error);
            toast({
                title: 'Error',
                description: 'Failed to record payment. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Approved': return 'default';
            case 'Pending Approval': return 'secondary';
            case 'Rejected': return 'destructive';
            default: return 'outline';
        }
    };

    if (!request) return null;

    const remainingAmount = request.amount - (request.paidAmount || 0);
    const installmentAmount = request.amount / request.installments;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Loan Request Details</DialogTitle>
                    <DialogDescription>Review and manage the loan request for {request.driverName}.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <p><strong>Driver:</strong> {request.driverName}</p>
                    <p><strong>Amount:</strong> ${request.amount.toLocaleString()}</p>
                    <p><strong>Installments:</strong> {request.installments} payments of ${installmentAmount.toFixed(2)}</p>
                    <p><strong>Reason:</strong> {request.reason || 'N/A'}</p>
                    <p><strong>Status:</strong> <Badge variant={getStatusVariant(request.status)}>{request.status}</Badge></p>

                    {request.status === 'Approved' && (
                        <>
                            <div className="border-t pt-4">
                                <p><strong>Paid Amount:</strong> ${(request.paidAmount || 0).toLocaleString()}</p>
                                <p><strong>Remaining:</strong> ${remainingAmount.toLocaleString()}</p>
                                <p><strong>Repayment Status:</strong> <Badge variant={request.repaymentStatus === 'Paid Off' ? 'default' : 'outline'}>{request.repaymentStatus}</Badge></p>
                            </div>

                            {request.repaymentStatus !== 'Paid Off' && (
                                <div className="border-t pt-4">
                                    <Label htmlFor="paymentAmount">Record Payment</Label>
                                    <div className="flex gap-2 mt-2">
                                        <Input
                                            id="paymentAmount"
                                            type="number"
                                            step="0.01"
                                            placeholder="Payment amount"
                                            value={paymentAmount}
                                            onChange={(e) => setPaymentAmount(e.target.value)}
                                        />
                                        <Button onClick={handlePayment} disabled={isUpdating}>
                                            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                            Record
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                    {request.status === 'Pending Approval' && canApprove && (
                        <div className="flex gap-2">
                            <Button variant="destructive" onClick={() => handleStatusUpdate('Rejected')} disabled={isUpdating}>
                                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Reject
                            </Button>
                            <Button onClick={() => handleStatusUpdate('Approved')} disabled={isUpdating}>
                                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Approve
                            </Button>
                        </div>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default LoanRequestDetailDialog;