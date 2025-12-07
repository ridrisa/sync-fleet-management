"use client";
import React, { useEffect, useState } from 'react';
import { Driver } from '@/entities/Driver';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/utils';
import AddDriverDialog from '@/components/AddDriverDialog';

const Drivers: React.FC = () => {
    const [drivers, setDrivers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        setIsLoading(true);
        try {
            const driverList = await Driver.list('createdAt:desc');
            setDrivers(driverList);
        } catch (error) {
            console.error("Failed to fetch drivers:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRowClick = (driverId: string) => {
        router.push(createPageUrl(`DriverDetail?driverId=${driverId}`));
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Active':
                return <Badge variant="default">Active</Badge>;
            case 'On Leave':
                return <Badge variant="secondary">On Leave</Badge>;
            case 'Inactive':
                return <Badge variant="destructive">Inactive</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Drivers"
                subtitle="Manage your driver workforce"
                actions={
                    <Button onClick={() => setIsAddDialogOpen(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add New Driver
                    </Button>
                }
            />

            <Card>
                <CardContent>
                    {isLoading ? (
                        <p>Loading drivers...</p>
                    ) : drivers.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>License No.</TableHead>
                                    <TableHead>License Expiry</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Joined On</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {drivers.map((driver) => (
                                    <TableRow key={driver.id} onClick={() => handleRowClick(driver.id)} className="cursor-pointer hover:bg-muted/50">
                                        <TableCell className="font-medium">{driver.firstName} {driver.lastName}</TableCell>
                                        <TableCell>{driver.email}</TableCell>
                                        <TableCell>{driver.phone}</TableCell>
                                        <TableCell>{driver.licenseNumber}</TableCell>
                                        <TableCell>{driver.licenseExpiry ? format(new Date(driver.licenseExpiry), 'PPP') : 'N/A'}</TableCell>
                                        <TableCell>{getStatusBadge(driver.status)}</TableCell>
                                        <TableCell>{driver.createdAt ? format(new Date(driver.createdAt), 'PPP') : 'N/A'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p>No drivers found. Add one to get started.</p>
                    )}
                </CardContent>
            </Card>

            <AddDriverDialog
                isOpen={isAddDialogOpen}
                onClose={() => setIsAddDialogOpen(false)}
                onDriverAdded={fetchDrivers}
            />
        </div>
    );
};

export default Drivers;