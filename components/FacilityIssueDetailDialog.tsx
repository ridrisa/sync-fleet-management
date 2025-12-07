import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { FacilitiesLog } from '@/entities/FacilitiesLog';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FacilityIssueDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    issue: any;
    onIssueUpdated: () => void;
}

const FacilityIssueDetailDialog: React.FC<FacilityIssueDetailDialogProps> = ({ open, onOpenChange, issue, onIssueUpdated }) => {
    const [isUpdating, setIsUpdating] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [newStatus, setNewStatus] = useState(issue?.status || '');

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
            setNewStatus(issue?.status || '');
        }
    }, [open, issue]);

    const canUpdateStatus = currentUser && (currentUser.role === 'admin' || currentUser.role === 'Supervisor');

    const handleStatusUpdate = async () => {
        if (newStatus === issue.status) return;
        setIsUpdating(true);
        try {
            await FacilitiesLog.update(issue.id, { status: newStatus });
            toast({
                title: 'Success',
                description: `Issue status has been updated to ${newStatus}.`,
            });
            onIssueUpdated();
            onOpenChange(false);
        } catch (error) {
            console.error('Failed to update issue status:', error);
            toast({
                title: 'Error',
                description: 'Failed to update status. Please try again.',
                variant: 'destructive',
            });
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Reported': return 'destructive';
            case 'In Progress': return 'secondary';
            case 'Resolved': return 'default';
            case 'Closed': return 'outline';
            default: return 'secondary';
        }
    };

    if (!issue) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Facility Issue Details</DialogTitle>
                    <DialogDescription>
                        {issue.issueType} issue reported on {format(new Date(issue.logDateTime), 'PPP')}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <p><strong>Status:</strong> <Badge variant={getStatusVariant(issue.status)}>{issue.status}</Badge></p>
                    <p><strong>Location:</strong> {issue.accommodation?.name || 'General'}</p>
                    <p><strong>Description:</strong> {issue.description}</p>
                    <p><strong>Reported By:</strong> {issue.reportedBy?.firstName || 'Unknown User'}</p>

                    {canUpdateStatus && (
                        <div className="border-t pt-4">
                            <label className="font-semibold">Update Status</label>
                            <div className="flex gap-2 mt-2">
                                <Select value={newStatus} onValueChange={setNewStatus}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Reported">Reported</SelectItem>
                                        <SelectItem value="In Progress">In Progress</SelectItem>
                                        <SelectItem value="Resolved">Resolved</SelectItem>
                                        <SelectItem value="Closed">Closed</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button onClick={handleStatusUpdate} disabled={isUpdating || newStatus === issue.status}>
                                    {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Update
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default FacilityIssueDetailDialog;