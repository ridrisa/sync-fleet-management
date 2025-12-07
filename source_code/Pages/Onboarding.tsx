"use client";

import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Organization } from '@/entities/Organization';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/utils';
import { Loader2 } from 'lucide-react';

export default function Onboarding() {
    const [orgName, setOrgName] = useState('');
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await User.me();
                setCurrentUser(user);
                if (user.organizationId) {
                    router.replace(createPageUrl('Dashboard'));
                }
            } catch (error) {
                console.error("Failed to fetch user", error);
                // Handle error, maybe redirect to login
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, [router]);

    const handleCreateOrganization = async () => {
        if (!orgName.trim() || !currentUser) {
            toast({ title: 'Error', description: 'Please enter an organization name.', variant: 'destructive' });
            return;
        }
        setIsCreating(true);
        try {
            const newOrg = await Organization.create({
                name: orgName,
                ownerId: currentUser.id,
            });

            await User.updateMyUserData({
                organizationId: newOrg.id,
            });

            toast({ title: 'Success', description: `Organization "${orgName}" created successfully!` });
            router.push(createPageUrl('Dashboard'));

        } catch (error) {
            console.error("Failed to create organization", error);
            toast({ title: 'Error', description: 'Could not create organization. Please try again.', variant: 'destructive' });
        } finally {
            setIsCreating(false);
        }
    };

    if (isLoading) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Welcome to FleetERP 360!</CardTitle>
                    <CardDescription>Let's set up your organization to get started.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="orgName">Organization Name</Label>
                        <Input
                            id="orgName"
                            placeholder="e.g., BARQ Express"
                            value={orgName}
                            onChange={(e) => setOrgName(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleCreateOrganization} disabled={isCreating} className="w-full">
                        {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Organization
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}