"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Warning } from '@/entities/Warning';
import { User } from '@/entities/User';
import { Driver } from '@/entities/Driver';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { initiateWorkflow } from '@/services/workflowService';

interface AddWarningDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    driverId: string;
    onWarningAdded: () => void;
}

const AddWarningDialog: React.FC<AddWarningDialogProps> = ({ open, onOpenChange, driverId, onWarningAdded }) => {
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        warningDate: new Date().toISOString().split('T')[0],
        reason: '',
        severity: 'Low',
    });

    useEffect(() => {
        if (open) {
            User.me().then(setCurrentUser).catch(console.error);
        }
    }, [open]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.reason) {
            toast({ title: 'Error', description: 'Please provide a reason for the warning.', variant: 'destructive' });
            return;
        }
        if (!currentUser) {
            toast({ title: 'Error', description: 'Could not identify the current user.', variant: 'destructive' });
            return;
        }
        setIsSaving(true);
        try {
            const warning = await Warning.create({
                ...formData,
                driverId,
                issuedById: currentUser.id,
            });

            const driver = await Driver.get(driverId);

            await initiateWorkflow({
                name: `Warning for ${driver.name}: ${formData.reason.substring(0, 30)}...`,
                type: 'Warning Issuance',
                initiatedById: currentUser.id,
                relatedEntityType: 'Driver',
                relatedEntityId: driverId,
            });

            toast({ title: 'Success', description: 'Warning issued and workflow started.' });
            onWarningAdded();
            onOpenChange(false);
            setFormData({ warningDate: new Date().toISOString().split('T')[0], reason: '', severity: 'Low' });
        } catch (error) {
            console.error('Failed to issue warning:', error);
            toast({ title: 'Error', description: 'Failed to issue warning.', variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Issue Warning / Violation</DialogTitle>
                    <DialogDescription>Record a new warning or violation for the driver.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="warningDate">Date</Label>
                        <input id="warningDate" name="warningDate" type="date" value={formData.warningDate} onChange={(e) => setFormData(p => ({ ...p, warningDate: e.target.value }))} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="severity">Severity</Label>
                        <Select name="severity" value={formData.severity} onValueChange={(value) => handleSelectChange('severity', value)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Low">Low</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="reason">Reason</Label>
                        <Textarea id="reason" name="reason" value={formData.reason} onChange={handleInputChange} placeholder="Describe the reason for the warning..." />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Issue Warning
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default AddWarningDialog;