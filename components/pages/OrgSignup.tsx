"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/lib/utils';
import { ArrowRight, UserPlus, Building } from 'lucide-react';

const OrgSignupPage = () => {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50 to-orange-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-lg shadow-2xl">
                <CardHeader className="text-center">
                    <div className="mx-auto w-fit bg-gradient-to-r from-amber-500 to-orange-500 p-3 rounded-full -mt-12 mb-4 border-4 border-white">
                        <Building className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Create Your Organization</CardTitle>
                    <CardDescription>Begin by creating a personal account. You'll then set up your organization.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-start space-x-4 p-4 border-l-4 border-amber-500 bg-amber-50/50 rounded-r-lg">
                        <UserPlus className="h-6 w-6 text-amber-600 mt-1" />
                        <div>
                            <h3 className="font-semibold">Step 1: Create Your Admin Account</h3>
                            <p className="text-sm text-muted-foreground">
                                First, you need to sign up for a personal account. This account will be the owner and first administrator of your new organization.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start space-x-4 p-4 border-l-4 border-orange-500 bg-orange-50/50 rounded-r-lg">
                        <Building className="h-6 w-6 text-orange-600 mt-1" />
                        <div>
                            <h3 className="font-semibold">Step 2: Set Up Your Organization</h3>
                            <p className="text-sm text-muted-foreground">
                                After creating your account, you will be automatically guided through setting up your organization's details.
                            </p>
                        </div>
                    </div>
                    <Button
                        size="lg"
                        className="w-full bg-gradient-to-r from-amber-600 to-orange-600 text-white text-base"
                        onClick={() => router.push(createPageUrl('signup'))}
                    >
                        Start by Creating Your Account
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};

export default OrgSignupPage;