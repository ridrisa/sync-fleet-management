"use client";

import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Organization } from '@/entities/Organization';
import useAppLevelAuth from '@/hooks/useAppLevelAuth';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Building, Users, CreditCard, ShieldCheck, History } from 'lucide-react';
import InviteUserDialog from '../components/settings/InviteUserDialog';
import UserManagementTable from '../components/settings/UserManagementTable';
import AuditLogTable from '../components/settings/AuditLogTable';

const SettingsPage: React.FC = () => {
    const { isLoggedIn } = useAppLevelAuth();
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [organization, setOrganization] = useState<any>(null);
    const [orgDetails, setOrgDetails] = useState({ name: '', address: '', contactEmail: '', contactPhone: '' });
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isInviteUserOpen, setInviteUserOpen] = useState(false);
    const { toast } = useToast();

    const fetchSettingsData = async (user: any) => {
        if (!user || !user.organizationId) {
            setIsLoading(false);
            return;
        };
        try {
            const [orgData, usersData] = await Promise.all([
                Organization.get(user.organizationId),
                User.filter({ organizationId: user.organizationId }),
            ]);
            setOrganization(orgData);
            setOrgDetails({
                name: orgData.name || '',
                address: orgData.address || '',
                contactEmail: orgData.contactEmail || '',
                contactPhone: orgData.contactPhone || '',
            });
            setUsers(usersData);
        } catch (error) {
            console.error("Failed to fetch settings data:", error);
            toast({ title: "Error", description: "Could not load settings data.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            if (isLoggedIn) {
                try {
                    const user = await User.me();
                    setCurrentUser(user);
                    if (user.role !== 'admin') {
                        setIsLoading(false);
                    } else {
                        await fetchSettingsData(user);
                    }
                } catch (error) {
                    console.error("Failed to fetch current user:", error);
                    setIsLoading(false);
                }
            } else {
                setIsLoading(false);
            }
        };
        init();
    }, [isLoggedIn]);

    const handleUpdateOrg = async () => {
        if (!organization || !orgDetails.name.trim()) return;
        setIsSaving(true);
        try {
            await Organization.update(organization.id, orgDetails);
            toast({ title: "Success", description: "Organization details updated." });
            setOrganization({ ...organization, ...orgDetails });
        } catch (error) {
            console.error("Failed to update organization:", error);
            toast({ title: "Error", description: "Could not update organization details.", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };

    const handleOrgInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setOrgDetails(prev => ({ ...prev, [name]: value }));
    };

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!currentUser || currentUser.role !== 'admin') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <ShieldCheck className="h-16 w-16 text-red-500 mb-4" />
                <h1 className="text-2xl font-bold">Access Denied</h1>
                <p className="text-muted-foreground">You do not have permission to view this page.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <PageHeader title="Admin Settings" subtitle="Manage your organization, users, and billing." />

            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="general"><Building className="mr-2 h-4 w-4" />General</TabsTrigger>
                    <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
                    <TabsTrigger value="billing"><CreditCard className="mr-2 h-4 w-4" />Billing</TabsTrigger>
                    <TabsTrigger value="audit"><History className="mr-2 h-4 w-4" />Audit Log</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Organization Settings</CardTitle>
                            <CardDescription>Update your organization's details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Organization Name</Label>
                                    <Input id="name" name="name" value={orgDetails.name} onChange={handleOrgInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="address">Address</Label>
                                    <Input id="address" name="address" value={orgDetails.address} onChange={handleOrgInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactEmail">Contact Email</Label>
                                    <Input id="contactEmail" name="contactEmail" type="email" value={orgDetails.contactEmail} onChange={handleOrgInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactPhone">Contact Phone</Label>
                                    <Input id="contactPhone" name="contactPhone" value={orgDetails.contactPhone} onChange={handleOrgInputChange} />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button onClick={handleUpdateOrg} disabled={isSaving} className="bg-amber-600 hover:bg-amber-700">
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </CardFooter>
                    </Card>
                </TabsContent>

                <TabsContent value="users" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>User Management</CardTitle>
                                <CardDescription>Invite and manage users in your organization.</CardDescription>
                            </div>
                            <Button onClick={() => setInviteUserOpen(true)} className="bg-amber-600 hover:bg-amber-700">Invite User</Button>
                        </CardHeader>
                        <CardContent>
                            <UserManagementTable users={users} onUsersChange={setUsers} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="billing" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Billing & Subscription</CardTitle>
                            <CardDescription>Manage your subscription plan and view invoices.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-800/50">
                                <h3 className="font-semibold">Current Plan: Pro</h3>
                                <p className="text-sm text-muted-foreground">Your plan renews on January 1, 2026.</p>
                            </div>
                            <div className="space-x-2">
                                <Button className="bg-amber-600 hover:bg-amber-700">Upgrade Plan</Button>
                                <Button variant="outline">View Invoices</Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="audit" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Audit Log</CardTitle>
                            <CardDescription>Track all activities and changes within the system.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AuditLogTable />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            <InviteUserDialog
                isOpen={isInviteUserOpen}
                onOpenChange={setInviteUserOpen}
                onUserInvited={() => fetchSettingsData(currentUser)}
            />
        </div>
    );
};

export default SettingsPage;