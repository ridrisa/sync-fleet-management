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
import { LeaveRequest } from '@/entities/LeaveRequest';
import { Driver } from '@/entities/Driver';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format, differenceInDays } from 'date-fns';

interface LeaveRequestDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    request: any;
    onRequestUpdated: () => void;
}

const LeaveRequestDetailDialog: React.FC<LeaveRequestDetailDialogProps> = ({ open, onOpenChange, request, onRequestUpdated }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();

    const handleStatusUpdate = async (status: 'Approved' | 'Rejected') => {
        setIsUpdating(true);
        try {
            await LeaveRequest.update(request.id, { status });

            if (status === 'Approved') {
                const driver = await Driver.get(request.driverId);
                const leaveDuration = differenceInDays(new Date(request.endDate), new Date(request.startDate)) + 1;

                let updatedBalances = {};
                if (request.leaveType === 'Annual') {
                    updatedBalances = { annualLeaveBalance: driver.annualLeaveBalance - leaveDuration };
                } else if (request.leaveType === 'Sick') {
                    updatedBalances = { sickLeaveBalance: driver.sickLeaveBalance - leaveDuration };
                }

                await Driver.update(request.driverId, { status: 'On Leave', ...updatedBalances });
            }

            toast({
                title: 'Success',
                description: `Leave request has been ${status.toLowerCase()}.`,
            });
            onRequestUpdated();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update leave request:', error);
            toast({
                title: 'Error',
                description: 'Failed to update leave request. Please try again.',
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Leave Request Details</DialogTitle>
                    <DialogDescription>Review and process the leave request for {request.driverName}.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <p><strong>Driver:</strong> {request.driverName}</p>
                    <p><strong>Leave Type:</strong> {request.leaveType}</p>
                    <p><strong>Dates:</strong> {format(new Date(request.startDate), 'PPP')} to {format(new Date(request.endDate), 'PPP')}</p>
                    <p><strong>Reason:</strong> {request.reason || 'N/A'}</p>
                    <p><strong>Status:</strong> <Badge variant={getStatusVariant(request.status)}>{request.status}</Badge></p>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                    {request.status === 'Pending Approval' && (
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

export default LeaveRequestDetailDialog;