"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { CODLog } from '@/entities/CODLog';
import { Loader2 } from 'lucide-react';

interface AddCODLogDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    driverId: string;
    onLogAdded: () => void;
}

const AddCODLogDialog: React.FC<AddCODLogDialogProps> = ({ open, onOpenChange, driverId, onLogAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        transactionDate: new Date().toISOString().split('T')[0],
        amount: '',
        orderId: '',
        notes: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.transactionDate || !formData.amount || !formData.orderId) {
            toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            await CODLog.create({
                ...formData,
                driverId,
                amount: parseFloat(formData.amount),
                status: 'Collected',
            });
            toast({ title: 'Success', description: 'COD log added successfully.' });
            onLogAdded();
            onOpenChange(false);
            setFormData({ transactionDate: new Date().toISOString().split('T')[0], amount: '', orderId: '', notes: '' });
        } catch (error) {
            console.error('Failed to add COD log:', error);
            toast({ title: 'Error', description: 'Failed to add COD log.', variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add COD Transaction</DialogTitle>
                    <DialogDescription>Record a new cash on delivery transaction.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="transactionDate">Transaction Date</Label>
                        <Input id="transactionDate" name="transactionDate" type="date" value={formData.transactionDate} onChange={handleInputChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" name="amount" type="number" value={formData.amount} onChange={handleInputChange} placeholder="e.g., 150.75" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="orderId">Order ID</Label>
                        <Input id="orderId" name="orderId" value={formData.orderId} onChange={handleInputChange} placeholder="e.g., HS-12345" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Log
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddCODLogDialog;