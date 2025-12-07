import React, { useEffect, useState } from 'react';
import { Vehicle } from '@/entities/Vehicle';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { PlusCircle, Car, Eye, Truck } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableLoadingState,
    TableEmptyState,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/lib/utils';
import AddVehicleDialog from '@/components/AddVehicleDialog';

const Vehicles: React.FC = () => {
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        setIsLoading(true);
        try {
            const vehicleList = await Vehicle.list('createdAt:desc');
            setVehicles(vehicleList);
        } catch (error) {
            console.error("Failed to fetch vehicles:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVehicleAdded = () => {
        fetchVehicles();
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Active':
                return <Badge variant="success" dot>Active</Badge>;
            case 'In Maintenance':
                return <Badge variant="warning" dot>Maintenance</Badge>;
            case 'Decommissioned':
                return <Badge variant="danger" dot>Decommissioned</Badge>;
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Vehicles"
                subtitle="Manage your fleet's vehicles"
                icon={<Car className="h-6 w-6" />}
                actions={
                    <Button onClick={() => setIsAddDialogOpen(true)} variant="primary">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Vehicle
                    </Button>
                }
            />
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Plate Number</TableHead>
                                <TableHead>Make & Model</TableHead>
                                <TableHead>Year</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableLoadingState rows={5} columns={5} />
                            ) : vehicles.length > 0 ? (
                                vehicles.map((vehicle) => (
                                    <TableRow key={vehicle.id} clickable onClick={() => router.push(createPageUrl('VehicleDetail', { id: vehicle.id }))}>
                                        <TableCell highlight>{vehicle.plateNumber}</TableCell>
                                        <TableCell>{`${vehicle.make} ${vehicle.model}`}</TableCell>
                                        <TableCell>{vehicle.year}</TableCell>
                                        <TableCell>{getStatusBadge(vehicle.status)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm">
                                                <Eye className="h-4 w-4 mr-1" />
                                                View
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableEmptyState
                                    icon={<Truck className="h-8 w-8" />}
                                    title="No vehicles yet"
                                    description="Get started by adding your first vehicle to the fleet."
                                    action={
                                        <Button onClick={() => setIsAddDialogOpen(true)} variant="primary" size="sm">
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Add Vehicle
                                        </Button>
                                    }
                                />
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <AddVehicleDialog
                open={isAddDialogOpen}
                onOpenChange={setIsAddDialogOpen}
                onVehicleAdded={handleVehicleAdded}
            />
        </div>
    );
};

export default Vehicles;