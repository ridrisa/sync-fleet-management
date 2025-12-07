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
import { useToast } from '@/components/ui/use-toast';
import { Expense } from '@/entities/Expense';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

interface ExpenseDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    expense: any;
    onExpenseUpdated: () => void;
}

const ExpenseDetailDialog: React.FC<ExpenseDetailDialogProps> = ({ open, onOpenChange, expense, onExpenseUpdated }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const handleStatusUpdate = async (status: 'Approved' | 'Rejected') => {
        setIsUpdating(true);
        try {
            await Expense.update(expense.id, { status });
            toast({
                title: 'Success',
                description: `Expense has been ${status.toLowerCase()}.`,
            });
            onExpenseUpdated();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update expense:', error);
            toast({
                title: 'Error',
                description: 'Failed to update expense. Please try again.',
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

    if (!expense) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Expense Details</DialogTitle>
                    <DialogDescription>Review and process the expense claim.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <p><strong>Category:</strong> {expense.category}</p>
                    <p><strong>Amount:</strong> ${expense.amount.toLocaleString()}</p>
                    <p><strong>Date:</strong> {format(new Date(expense.date), 'PPP')}</p>
                    <p><strong>Description:</strong> {expense.description || 'N/A'}</p>
                    {expense.receiptUrl && (
                        <p><strong>Receipt:</strong> <a href={expense.receiptUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View Receipt</a></p>
                    )}
                    <p><strong>Status:</strong> <Badge variant={getStatusVariant(expense.status)}>{expense.status}</Badge></p>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                    {expense.status === 'Pending Approval' && (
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

export default ExpenseDetailDialog;