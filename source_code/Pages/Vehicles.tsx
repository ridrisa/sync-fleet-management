import React, { useEffect, useState } from 'react';
import { Vehicle } from '@/entities/Vehicle';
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
import { useRouter } from 'next/navigation';
import { createPageUrl } from '@/utils';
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

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Active':
                return 'default';
            case 'In Maintenance':
                return 'secondary';
            case 'Decommissioned':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    return (
        <div>
            <PageHeader title="Vehicles" subtitle="Manage your fleet's vehicles.">
                <Button onClick={() => setIsAddDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Vehicle
                </Button>
            </PageHeader>
            <Card>
                <CardContent>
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
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">Loading...</TableCell>
                                </TableRow>
                            ) : vehicles.length > 0 ? (
                                vehicles.map((vehicle) => (
                                    <TableRow key={vehicle.id}>
                                        <TableCell className="font-medium">{vehicle.plateNumber}</TableCell>
                                        <TableCell>{`${vehicle.make} ${vehicle.model}`}</TableCell>
                                        <TableCell>{vehicle.year}</TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(vehicle.status)}>{vehicle.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={() => router.push(createPageUrl('VehicleDetail', { id: vehicle.id }))}>View</Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center">No vehicles found.</TableCell>
                                </TableRow>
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