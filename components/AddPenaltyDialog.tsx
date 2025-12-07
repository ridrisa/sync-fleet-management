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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Penalty } from '@/entities/Penalty';
import { User } from '@/entities/User';
import { Loader2 } from 'lucide-react';

interface AddPenaltyDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onPenaltyAdded: () => void;
    driverId: string;
}

const AddPenaltyDialog: React.FC<AddPenaltyDialogProps> = ({ open, onOpenChange, onPenaltyAdded, driverId }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any | null>(null);
    const [formData, setFormData] = useState({
        penaltyDate: new Date().toISOString().split('T')[0],
        reason: '',
        amount: '',
    });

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

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.reason || !driverId || !currentUser) {
            toast({ title: 'Error', description: 'Reason is required.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await Penalty.create({
                driverId,
                penaltyDate: formData.penaltyDate,
                reason: formData.reason,
                amount: formData.amount ? parseFloat(formData.amount) : undefined,
                issuedById: currentUser.id,
            });

            toast({
                title: 'Success',
                description: 'Penalty has been issued successfully.',
            });
            onPenaltyAdded();
            onOpenChange(false);
            setFormData({
                penaltyDate: new Date().toISOString().split('T')[0],
                reason: '',
                amount: '',
            });
        } catch (error) {
            console.error('Failed to add penalty:', error);
            toast({
                title: 'Error',
                description: 'Failed to issue penalty. Please try again.',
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
                    <DialogTitle>Issue Penalty</DialogTitle>
                    <DialogDescription>Issue a new penalty or warning to the driver.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="penaltyDate" className="text-right">Date</Label>
                        <Input id="penaltyDate" name="penaltyDate" type="date" value={formData.penaltyDate} onChange={handleInputChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="amount" className="text-right">Amount</Label>
                        <Input id="amount" name="amount" type="number" value={formData.amount} onChange={handleInputChange} className="col-span-3" placeholder="Optional penalty amount" />
                    </div>
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label htmlFor="reason" className="text-right pt-2">Reason</Label>
                        <Textarea id="reason" name="reason" value={formData.reason} onChange={handleInputChange} className="col-span-3" placeholder="Describe the reason for the penalty..." />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Issue Penalty
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddPenaltyDialog;