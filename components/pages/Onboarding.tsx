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
import { createPageUrl } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { getSupabaseClient } from '@/lib/supabase/client';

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
            } catch (error: any) {
                console.error("Failed to fetch user", error);

                // If user profile doesn't exist, try to create it from auth user
                if (error?.code === 'PGRST116' || error?.message?.includes('No rows returned')) {
                    const supabase = getSupabaseClient();
                    const { data: { user: authUser } } = await supabase.auth.getUser();

                    if (authUser) {
                        const { error: insertError } = await supabase
                            .from('users')
                            .insert({
                                id: authUser.id,
                                email: authUser.email,
                                first_name: authUser.user_metadata?.first_name || 'User',
                                last_name: authUser.user_metadata?.last_name || '',
                                role: 'admin',
                                status: 'Active',
                            });

                        if (!insertError) {
                            // Retry fetching the user
                            const newUser = await User.me();
                            setCurrentUser(newUser);
                        } else {
                            console.error('Error creating user profile:', insertError);
                            router.replace('/login');
                        }
                    } else {
                        router.replace('/login');
                    }
                } else {
                    router.replace('/login');
                }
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
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex">
            {/* Left Panel - Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 p-12 flex-col justify-between relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <img
                            src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
                            alt="BARQ Logo"
                            className="h-12"
                        />
                    </div>
                    <p className="text-amber-100 text-lg mt-2">Fleet Management System</p>
                </div>

                <div className="relative z-10 space-y-6">
                    <h1 className="text-4xl font-bold text-white leading-tight">
                        Almost There!<br />
                        <span className="text-amber-200">Set Up Your Organization</span>
                    </h1>
                    <p className="text-amber-100 text-lg max-w-md">
                        Create your organization to start managing your fleet, drivers, and deliveries all in one place.
                    </p>
                </div>

                <div className="relative z-10 text-amber-200 text-sm">
                    &copy; 2024 BARQ Delivery. All rights reserved.
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-gray-50">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <img
                            src="https://storage.googleapis.com/space-apps-assets/store_plNMPOpy2U/QgZTMDRRON-logo.png"
                            alt="BARQ Logo"
                            className="h-16 mx-auto mb-4"
                        />
                    </div>

                    <Card className="border-0 shadow-xl bg-white">
                        <CardContent className="p-8">
                            <div className="text-center mb-8">
                                <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                                    <span className="text-3xl">🏢</span>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Create Your Organization</h2>
                                <p className="text-gray-500 mt-2">
                                    {currentUser ? `Welcome, ${currentUser.firstName || 'User'}! Let's get you set up.` : 'Set up your organization to get started.'}
                                </p>
                            </div>

                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="orgName" className="text-gray-700 font-medium">
                                        Organization Name
                                    </Label>
                                    <Input
                                        id="orgName"
                                        placeholder="e.g., BARQ Express"
                                        value={orgName}
                                        onChange={(e) => setOrgName(e.target.value)}
                                        className="h-12 border-gray-200 focus:border-amber-500 focus:ring-amber-500"
                                    />
                                </div>

                                <Button
                                    onClick={handleCreateOrganization}
                                    disabled={isCreating || !orgName.trim()}
                                    className="w-full h-12 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-base transition-all duration-200 shadow-lg shadow-amber-500/30"
                                >
                                    {isCreating ? (
                                        <>
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                            Creating Organization...
                                        </>
                                    ) : (
                                        'Create Organization'
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <p className="text-center text-gray-400 text-sm mt-6 lg:hidden">
                        &copy; 2024 BARQ Delivery. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}