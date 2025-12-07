/**
 * Drivers Page - Example Refactored Version
 *
 * This is an example of how to refactor the Drivers page to use the new
 * reusable components (DataTable, StatusBadge, etc.)
 *
 * Compare this to the original Drivers.tsx to see the improvements.
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Driver } from '@/entities/Driver';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Eye, Edit, Trash2 } from 'lucide-react';
import {
    DataTable,
    StatusBadge,
    LoadingState,
    Column,
} from '@/components/common';
import AddDriverDialog from '@/components/AddDriverDialog.refactored';
import EditDriverDialog from '@/components/EditDriverDialog';
import Layout from '@/components/Layout/layout';

const DriversPage = () => {
    const router = useRouter();
    const { toast } = useToast();
    const [drivers, setDrivers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [selectedDriver, setSelectedDriver] = useState<any>(null);

    // Fetch drivers
    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        setIsLoading(true);
        try {
            const data = await Driver.list();
            setDrivers(data);
        } catch (error) {
            console.error('Failed to fetch drivers:', error);
            toast({
                title: 'Error',
                description: 'Failed to load drivers',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle driver deletion
    const handleDelete = async (driver: any) => {
        if (!confirm(`Are you sure you want to delete ${driver.name}?`)) return;

        try {
            await Driver.delete(driver.id);
            toast({
                title: 'Success',
                description: 'Driver deleted successfully',
            });
            fetchDrivers();
        } catch (error) {
            console.error('Failed to delete driver:', error);
            toast({
                title: 'Error',
                description: 'Failed to delete driver',
                variant: 'destructive',
            });
        }
    };

    // Handle edit
    const handleEdit = (driver: any) => {
        setSelectedDriver(driver);
        setIsEditDialogOpen(true);
    };

    // Define table columns
    const columns: Column<any>[] = [
        {
            key: 'name',
            header: 'Driver Name',
            sortable: true,
            searchable: true,
            render: (driver) => (
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
                        <span className="text-sm font-semibold text-amber-800">
                            {driver.name.charAt(0).toUpperCase()}
                        </span>
                    </div>
                    <span className="font-medium">{driver.name}</span>
                </div>
            ),
        },
        {
            key: 'employeeId',
            header: 'Employee ID',
            sortable: true,
            searchable: true,
        },
        {
            key: 'contactNumber',
            header: 'Contact',
            sortable: true,
            searchable: true,
        },
        {
            key: 'position',
            header: 'Position',
            sortable: true,
            searchable: true,
            render: (driver) => (
                <span className="text-sm text-gray-600">{driver.position}</span>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            sortable: true,
            render: (driver) => <StatusBadge status={driver.status} />,
        },
        {
            key: 'licenseNumber',
            header: 'License',
            sortable: true,
            searchable: true,
            render: (driver) => (
                <span className="text-sm font-mono">{driver.licenseNumber}</span>
            ),
        },
        {
            key: 'joiningDate',
            header: 'Joined',
            sortable: true,
            render: (driver) => (
                <span className="text-sm">
                    {new Date(driver.joiningDate).toLocaleDateString()}
                </span>
            ),
        },
        {
            key: 'actions',
            header: 'Actions',
            sortable: false,
            className: 'text-right',
            render: (driver) => (
                <div className="flex items-center justify-end gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/drivers/${driver.id}`);
                        }}
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(driver);
                        }}
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(driver);
                        }}
                    >
                        <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <Layout currentPageName="Drivers">
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Drivers
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Manage your fleet drivers and their information
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsAddDialogOpen(true)}
                        className="bg-amber-600 hover:bg-amber-700"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Driver
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Total Drivers
                                </p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                    {drivers.length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Active
                                </p>
                                <p className="text-3xl font-bold text-green-600 mt-1">
                                    {drivers.filter((d) => d.status === 'Active').length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    On Leave
                                </p>
                                <p className="text-3xl font-bold text-yellow-600 mt-1">
                                    {drivers.filter((d) => d.status === 'On Leave').length}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Pending
                                </p>
                                <p className="text-3xl font-bold text-orange-600 mt-1">
                                    {drivers.filter((d) => d.status === 'Pending Onboarding').length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Drivers Table */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                    <DataTable
                        data={drivers}
                        columns={columns}
                        loading={isLoading}
                        emptyMessage="No drivers found"
                        emptyAction={{
                            label: 'Add Your First Driver',
                            onClick: () => setIsAddDialogOpen(true),
                        }}
                        onRowClick={(driver) => router.push(`/drivers/${driver.id}`)}
                        showSearch={true}
                        searchPlaceholder="Search by name, ID, phone, or license..."
                    />
                </div>
            </div>

            {/* Dialogs */}
            <AddDriverDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onDriverAdded={fetchDrivers}
            />

            {selectedDriver && (
                <EditDriverDialog
                    open={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    driver={selectedDriver}
                    onDriverUpdated={fetchDrivers}
                />
            )}
        </Layout>
    );
};

export default DriversPage;
