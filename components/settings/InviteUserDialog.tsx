"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { SendEmail } from '@/integrations/Core';
import { User } from '@/entities/User';
import { Organization } from '@/entities/Organization';

interface InviteUserDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onUserInvited: () => void;
}

const InviteUserDialog: React.FC<InviteUserDialogProps> = ({ isOpen, onOpenChange, onUserInvited }) => {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('user');
    const [isSending, setIsSending] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [organization, setOrganization] = useState<any>(null);
    const { toast } = useToast();

    useEffect(() => {
        const fetchData = async () => {
            if (isOpen) {
                try {
                    const user = await User.me();
                    setCurrentUser(user);
                    if (user.organizationId) {
                        const org = await Organization.get(user.organizationId);
                        setOrganization(org);
                    }
                } catch (error) {
                    console.error("Failed to fetch user data:", error);
                }
            }
        };
        fetchData();
    }, [isOpen]);

    const handleInvite = async () => {
        if (!email || !role) {
            toast({ title: "Error", description: "Please provide an email and a role.", variant: "destructive" });
            return;
        }
        setIsSending(true);
        try {
            const subject = `You're invited to join ${organization?.name || 'an organization'} on FleetERP 360`;
            const body = `
Hello,

You have been invited to join ${organization?.name || 'an organization'} on FleetERP 360 as a ${role}.

Please sign up at the following link to get started:
${typeof window !== 'undefined' ? window.location.origin : ''}/signup

Once you have signed up, an administrator will assign you to the organization.

Thank you,
The ${organization?.name || 'FleetERP 360'} Team
            `;

            await SendEmail({ to: email, subject, body });

            toast({ title: "Success", description: `Invitation sent to ${email}. Please assign them to your organization after they sign up.` });
            onUserInvited();
            onOpenChange(false);
            setEmail('');
            setRole('user');
        } catch (error) {
            console.error("Failed to send invitation:", error);
            toast({ title: "Error", description: "Could not send invitation. Please try again.", variant: "destructive" });
        } finally {
            setIsSending(false);
        }
    };

    const roles = ["admin", "user", "Driver", "Supervisor", "HROfficer", "FinanceOfficer", "FleetManager"];

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Invite New User</DialogTitle>
                    <DialogDescription>
                        Send an invitation to a new user to join your organization. After they sign up, you will need to assign them to your organization from the database tab.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select value={role} onValueChange={setRole}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleInvite} disabled={isSending} className="bg-amber-600 hover:bg-amber-700">
                        {isSending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Send Invitation
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default InviteUserDialog;
