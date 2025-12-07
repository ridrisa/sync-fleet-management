import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Vehicle } from '@/entities/Vehicle';
import { Driver } from '@/entities/Driver';
import { VehicleAssignment } from '@/entities/VehicleAssignment';
import { VehicleLog } from '@/entities/VehicleLog';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Edit, User, Wrench, PlusCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import EditVehicleDialog from '@/components/EditVehicleDialog';
import AddVehicleLogDialog from '@/components/AddVehicleLogDialog';
import AssignVehicleDialog from '@/components/AssignVehicleDialog';

const VehicleDetail: React.FC = () => {
    const router = useRouter();
    const [vehicleId, setVehicleId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [vehicleData, setVehicleData] = useState<any>(null);
    const [dialogState, setDialogState] = useState({
        editVehicle: false,
        addLog: false,
        assignDriver: false,
    });

    useEffect(() => {
        const id = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null;
        setVehicleId(id);
        if (id) {
            fetchData(id);
        }
    }, []);

    const fetchData = async (id: string) => {
        setIsLoading(true);
        try {
            const vehicle = await Vehicle.get(id);
            const [assignments, logs] = await Promise.all([
                VehicleAssignment.filter({ vehicleId: id }, "assignmentDate:desc"),
                VehicleLog.filter({ vehicleId: id }, "dateTime:desc"),
            ]);

            let driver = null;
            const activeAssignment = assignments.find(a => a.isActive);
            if (activeAssignment) {
                driver = await Driver.get(activeAssignment.driverId);
            }

            setVehicleData({
                vehicle,
                driver,
                assignments,
                logs,
            });
        } catch (error) {
            console.error('Failed to fetch vehicle data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active': return 'success';
            case 'in maintenance': return 'warning';
            case 'decommissioned': return 'destructive';
            default: return 'outline';
        }
    };

    if (isLoading) {
        return (
            <div>
                <div className="mb-6">
                    <Skeleton className="h-8 w-64 mb-2" />
                    <Skeleton className="h-4 w-96" />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        );
    }

    if (!vehicleData) {
        return <div className="text-center p-8">Vehicle not found.</div>;
    }

    const { vehicle, driver, assignments, logs } = vehicleData;

    return (
        <div>
            <PageHeader
                title={`${vehicle.make} ${vehicle.model}`}
                subtitle={`Plate No: ${vehicle.plateNumber}`}
                onBack={() => router.back()}
            >
                <Button onClick={() => setDialogState({ ...dialogState, editVehicle: true })}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Vehicle
                </Button>
            </PageHeader>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Vehicle Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4 text-sm">
                            <div><strong>Status:</strong> <Badge variant={getStatusVariant(vehicle.status)}>{vehicle.status}</Badge></div>
                            <div><strong>Year:</strong> {vehicle.year}</div>
                            <div><strong>VIN:</strong> {vehicle.vin || 'N/A'}</div>
                            <div><strong>Fuel Type:</strong> {vehicle.fuelType}</div>
                            <div><strong>Insurance Expiry:</strong> {vehicle.insuranceExpiryDate ? format(new Date(vehicle.insuranceExpiryDate), 'PPP') : 'N/A'}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center"><User className="mr-2 h-5 w-5 text-blue-600" />Driver Assignment</CardTitle>
                                <CardDescription>Current and past driver assignments.</CardDescription>
                            </div>
                            <Button size="sm" onClick={() => setDialogState({ ...dialogState, assignDriver: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                {driver ? 'Re-assign' : 'Assign'}
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {driver ? (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="font-semibold">{driver.name}</h4>
                                    <p className="text-sm text-muted-foreground">Employee ID: {driver.employeeId}</p>
                                    <p className="text-xs text-muted-foreground">Assigned on: {format(new Date(assignments.find(a => a.isActive).assignmentDate), 'PPP')}</p>
                                </div>
                            ) : (
                                <p className="text-muted-foreground">No driver currently assigned.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1.5">
                                <CardTitle className="flex items-center"><Wrench className="mr-2 h-5 w-5 text-orange-600" />Vehicle Logs</CardTitle>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => setDialogState({ ...dialogState, addLog: true })}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Log
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {logs.length > 0 ? (
                                <ul className="space-y-2 text-sm">
                                    {logs.slice(0, 5).map(log => (
                                        <li key={log.id} className="border-b pb-2">
                                            <div className="flex justify-between">
                                                <p className="font-medium">{log.logType}</p>
                                                <p className="text-xs text-muted-foreground">{format(new Date(log.dateTime), 'PPp')}</p>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Mileage: {log.mileage} km</p>
                                            {log.notes && <p className="text-xs mt-1">{log.notes}</p>}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No logs recorded.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <EditVehicleDialog
                open={dialogState.editVehicle}
                onOpenChange={() => setDialogState({ ...dialogState, editVehicle: false })}
                vehicle={vehicle}
                onVehicleUpdated={() => fetchData(vehicleId!)}
            />
            <AddVehicleLogDialog
                open={dialogState.addLog}
                onOpenChange={() => setDialogState({ ...dialogState, addLog: false })}
                vehicleId={vehicleId!}
                vehicleName={`${vehicle.make} ${vehicle.model}`}
                onLogAdded={() => fetchData(vehicleId!)}
            />
            <AssignVehicleDialog
                open={dialogState.assignDriver}
                onOpenChange={() => setDialogState({ ...dialogState, assignDriver: false })}
                vehicleId={vehicleId!}
                onAssign={() => fetchData(vehicleId!)}
            />
        </div>
    );
};

export default VehicleDetail;